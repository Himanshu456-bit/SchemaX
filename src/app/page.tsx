

"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import { useToast } from "@/hooks/use-toast"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import { Header } from "@/components/header"
import type { QueryResult, QueryAnalysis } from "@/app/types"
import { QueryEditorPanel } from "@/components/query-editor-panel"
import { ResultsPanel } from "@/components/results-panel"
import { SidePanel } from "@/components/side-panel"
import { DatabaseSidebar } from "@/components/database-sidebar"
import { Database, History, Table, Terminal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Loader } from "@/components/loader"
import { AIHelpBox } from "@/components/ai-help-box";
import { generateSql } from "@/ai/flows/generate-sql-flow";
import { analyzeSql } from "@/ai/flows/analyze-sql-flow";


const initialQuery = ""

interface DatabaseStructure {
  [dbName: string]: {
    tablesData: { [tableName: string]: QueryResult };
    tablesSchemas: { [tableName: string]: QueryResult };
  }
}

const initialDatabases: DatabaseStructure = {
  schemax_db: {
    tablesData: {},
    tablesSchemas: {},
  }
}

export default function Home() {
  const [isAppLoading, setIsAppLoading] = useState<boolean>(true)
  const [isFadingOut, setIsFadingOut] = useState<boolean>(false)
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [isLaunching, setIsLaunching] = useState(false)
  const [query, setQuery] = useState<string>(initialQuery)
  const [results, setResults] = useState<QueryResult | null>(null)
  const [queryAnalysis, setQueryAnalysis] = useState<QueryAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [history, setHistory] = useState<string[]>([])
  const [databases, setDatabases] = useState<DatabaseStructure>(initialDatabases)
  const [currentDatabase, setCurrentDatabase] = useState<string | null>("schemax_db")
  const [mobileView, setMobileView] = useState<'editor' | 'results'>('editor')
  const [isAiHelpOpen, setIsAiHelpOpen] = useState(false);
  const { toast } = useToast()
  const queryEditorRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const progressInterval = setInterval(() => {
      setLoadingProgress(prev => {
        const newProgress = prev + 2;
        if (newProgress >= 100) {
          clearInterval(progressInterval);
          setLoadingProgress(100);
          setIsLaunching(true);
          // Wait for launch animation (1.5s)
          setTimeout(() => {
            setIsFadingOut(true); // Start fade out
            // Wait for fade out (1000ms) then unmount loader
            setTimeout(() => {
              setIsAppLoading(false);
            }, 1000);
          }, 1500);
          return 100;
        }
        return newProgress;
      });
    }, 50); // ~2.5s to load

    return () => clearInterval(progressInterval);
  }, []);

  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem("schemax-history")
      if (storedHistory) setHistory(JSON.parse(storedHistory))

      const storedDatabases = localStorage.getItem("schemax-databases")
      if (storedDatabases) {
        const parsed = JSON.parse(storedDatabases)
        if (typeof parsed === 'object' && parsed !== null && Object.keys(parsed).length > 0) {
          setDatabases(parsed)
        }
      }
      
      const storedCurrentDb = localStorage.getItem("schemax-current-database")
      if (storedCurrentDb) {
        setCurrentDatabase(storedCurrentDb)
      } else {
        const dbKeys = storedDatabases ? Object.keys(JSON.parse(storedDatabases)) : [];
        setCurrentDatabase(dbKeys.length > 0 ? dbKeys[0] : null);
      }

    } catch (e) {
      console.error("Failed to read from localStorage", e)
      toast({ variant: "destructive", title: "Could not load saved data" })
    }
  }, [toast])

  const updateHistory = (newQuery: string) => {
    const updatedHistory = [newQuery, ...history.filter((h) => h !== newQuery)].slice(0, 50)
    setHistory(updatedHistory)
    try {
      localStorage.setItem("schemax-history", JSON.stringify(updatedHistory))
    } catch (e) {
      console.error("Failed to write to localStorage", e)
    }
  }

  const handleExecuteQuery = (queryToRun?: string) => {
    const editor = queryEditorRef.current;
    
    let selectedQuery;
    if (typeof queryToRun === 'string') {
        selectedQuery = queryToRun;
    } else {
        selectedQuery = editor && editor.selectionStart !== editor.selectionEnd
            ? editor.value.substring(editor.selectionStart, editor.selectionEnd)
            : query;
    }

    if (!selectedQuery.trim()) {
      toast({ variant: "destructive", title: "Empty Query", description: "Cannot execute an empty query." })
      return
    }

    setMobileView('results');
    setIsLoading(true)
    setError(null)
    setResults(null)
    setQueryAnalysis(null);
    updateHistory(selectedQuery)

    setTimeout(() => {
      const parseSqlValues = (valueString: string) => {
        const values = [];
        let currentVal = '';
        let inString = false;
        let quoteChar = '';
        let parenDepth = 0;
      
        for (let i = 0; i < valueString.length; i++) {
          const char = valueString[i];
      
          if (inString) {
            if (char === quoteChar) {
              inString = false;
            }
            currentVal += char;
          } else {
            if (char === "'" || char === '"') {
              inString = true;
              quoteChar = char;
              currentVal += char;
            } else if (char === '(') {
              parenDepth++;
              currentVal += char;
            } else if (char === ')') {
              parenDepth--;
              currentVal += char;
            } else if (char === ',' && parenDepth === 0) {
              values.push(currentVal.trim());
              currentVal = '';
            } else {
              currentVal += char;
            }
          }
        }
        values.push(currentVal.trim());
      
        return values.map(v => {
          if ((v.startsWith("'") && v.endsWith("'")) || (v.startsWith('"') && v.endsWith('"'))) {
            return v.slice(1, -1);
          }
          if (v.toLowerCase() === 'null') return "NULL";
          if (v.toLowerCase() === 'current_timestamp') return new Date().toISOString();
          const num = Number(v);
          return isNaN(num) || v === "" ? v : num;
        });
      };

      const evaluateCondition = (operator: string, rowValue: any, conditionValue: any) => {
        const numRowValue = Number(rowValue);
        const numConditionValue = Number(conditionValue);
    
        if (typeof rowValue !== 'string' && !isNaN(numRowValue) && !isNaN(numConditionValue)) {
            rowValue = numRowValue;
            conditionValue = numConditionValue;
        }

        switch (operator) {
            case '=': return rowValue == conditionValue;
            case '!=': return rowValue != conditionValue;
            case '>': return rowValue > conditionValue;
            case '<': return rowValue < conditionValue;
            case '>=': return rowValue >= conditionValue;
            case '<=': return rowValue <= conditionValue;
            default: return false;
        }
      }

      const parseWhereClause = (whereClause: string | undefined): ((row: (string|number)[], headers: string[]) => boolean) => {
        if (!whereClause) return () => true;
    
        const conditionMatch = whereClause.trim().match(/^["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?\s*(!=|>=|<=|=|>|<)\s*(.*)$/s);
        if (!conditionMatch) {
            throw new Error(`Unsupported WHERE clause format: ${whereClause}`);
        }
        
        const [, column, operator, valueStr] = conditionMatch;
        
        let value: string|number = valueStr.trim();
        if ((value.startsWith("'") && value.endsWith("'")) || (value.startsWith('"') && value.endsWith('"'))) {
            value = value.slice(1, -1);
        } else {
            const num = Number(value);
            value = isNaN(num) || value === '' ? value : num;
        }
    
        return (row: (string|number)[], headers: string[]) => {
            const colIndex = headers.findIndex(h => h.toLowerCase() === column.toLowerCase());
            if (colIndex === -1) {
                throw new Error(`Unknown column '${column}' in WHERE clause.`);
            }
            const rowValue = row[colIndex];
            return evaluateCondition(operator, rowValue, value);
        };
      }


      let tempDatabases = JSON.parse(JSON.stringify(databases))
      let newCurrentDb = currentDatabase;
      let lastResult: QueryResult | null = null
      let messages: string[] = []

      try {
        const queries = selectedQuery
          .split(';')
          .map(q => q.trim())
          .filter(q => q.length > 0)

        if (queries.length > 1) {
          throw new Error("Multiple queries are not supported. Please run one query at a time.");
        }

        const singleQuery = queries[0] || ""

        if (!singleQuery) {
           setResults({
            headers: ["Status"],
            rows: [["Query executed successfully (no commands found)."]],
          })
          setIsLoading(false)
          return
        }

        const cleanedQuery = singleQuery
          .replace(/--.*$/gm, "")
          .replace(/\/\*[\s\S]*?\*\//g, "")
          .trim()

        if (cleanedQuery) {
          const lowerCaseQuery = cleanedQuery.toLowerCase()

          const createTableMatch = lowerCaseQuery.match(/^create\s+table\s+(?:if\s+not\s+exists\s+)?(?:["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?)\s*\(([\s\S]+)\)/);
          const describeMatch = lowerCaseQuery.match(/^(?:describe|desc)\s+(?:table\s+)?(?:["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?)$/);
          const insertMatch = cleanedQuery.match(/^insert\s+into\s+["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?\s*(?:\(([^)]+)\))?\s*values\s*([\s\S]*)/i)
          const insertSetMatch = cleanedQuery.match(/^insert\s+into\s+["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?\s+set\s+([\s\S]+)/i);
          const selectMatch = lowerCaseQuery.match(/^select\s+(.+?)\s+from\s+["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?(?:\s+where\s+(.+?))?(?:\s+order\s+by\s+(.+?))?(?:\s+limit\s+(\d+))?$/)
          const updateMatch = cleanedQuery.match(/^update\s+["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?\s+set\s+([\s\S]+?)(?:\s+where\s+([\s\S]+))?$/i);
          const dropTableMatch = lowerCaseQuery.match(/^drop\s+table\s+(?:if\s+exists\s+)?["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?$/);
          const deleteMatch = cleanedQuery.match(/^delete\s+from\s+["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?(?:\s+where\s+([\s\S]+))?$/i);
          const alterTableMatch = cleanedQuery.match(/^alter\s+table\s+["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?\s+(.*)$/i);
          const truncateTableMatch = lowerCaseQuery.match(/^truncate\s+table\s+["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?$/);
          const renameTableMatch = lowerCaseQuery.match(/^rename\s+table\s+["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?\s+to\s+["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?$/);

          const createDbMatch = lowerCaseQuery.match(/^create\s+database\s+(?:if\s+not\s+exists\s+)?(?:["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?)$/);
          const dropDbMatch = lowerCaseQuery.match(/^drop\s+database\s+(?:if\s+exists\s+)?(?:["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?)$/);
          const useDbMatch = lowerCaseQuery.match(/^use\s+(?:["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?)$/);
          const showDatabasesMatch = lowerCaseQuery.match(/^show\s+databases$/);
          const showTablesMatch = lowerCaseQuery.match(/^show\s+tables$/);
          
          if (showDatabasesMatch) {
            const dbNames = Object.keys(tempDatabases);
            lastResult = {
              headers: [`Database (${dbNames.length})`],
              rows: dbNames.map(name => [name])
            };
            messages.push(`Showing ${dbNames.length} databases.`);

          } else if (showTablesMatch) {
            if (!newCurrentDb) {
              throw new Error("No database selected.");
            }
            const tableNames = Object.keys(tempDatabases[newCurrentDb].tablesSchemas);
            lastResult = {
              headers: [`Tables_in_${newCurrentDb} (${tableNames.length})`],
              rows: tableNames.map(name => [name])
            };
            messages.push(`Showing ${tableNames.length} tables from ${newCurrentDb}.`);

          } else if (createDbMatch) {
            const dbName = createDbMatch[1];
            const ifNotExists = createDbMatch[0].includes('if not exists');
            if (tempDatabases[dbName]) {
              if (ifNotExists) {
                const message = `Database '${dbName}' already exists, statement skipped.`;
                messages.push(message);
                lastResult = { headers: ["Status"], rows: [[message]] };
              } else {
                throw new Error(`Database '${dbName}' already exists.`);
              }
            } else {
                tempDatabases[dbName] = { tablesData: {}, tablesSchemas: {} };
                const message = `Database '${dbName}' created successfully.`;
                messages.push(message);
                lastResult = { headers: ["Status"], rows: [[message]] };
            }

          } else if (dropDbMatch) {
            const dbName = dropDbMatch[1];
            const ifExists = dropDbMatch[0].includes('if exists');
            if (!tempDatabases[dbName]) {
              if (ifExists) {
                const message = `Database '${dbName}' does not exist, statement skipped.`;
                messages.push(message);
                lastResult = { headers: ["Status"], rows: [[message]] };
              } else {
                 throw new Error(`Database '${dbName}' doesn't exist.`);
              }
            } else {
                delete tempDatabases[dbName];
                if (dbName === newCurrentDb) {
                  const remainingDbs = Object.keys(tempDatabases);
                  newCurrentDb = remainingDbs.length > 0 ? remainingDbs[0] : null;
                }
                const message = `Database '${dbName}' dropped successfully.`;
                messages.push(message);
                lastResult = { headers: ["Status"], rows: [[message]] };
            }

          } else if (useDbMatch) {
            const dbName = useDbMatch[1];
            if (!tempDatabases[dbName]) {
              throw new Error(`Database '${dbName}' doesn't exist.`);
            }
            newCurrentDb = dbName;
            const message = `Database changed to '${dbName}'.`;
            messages.push(message);
            lastResult = { headers: ["Status"], rows: [[message]] };

          } else if (deleteMatch) {
            if (!newCurrentDb) throw new Error("No database selected");
            const tableName = deleteMatch[1];
            const tableData = tempDatabases[newCurrentDb].tablesData[tableName];
            if (!tableData) {
              throw new Error(`Table '${tableName}' doesn't exist.`);
            }
          
            const whereClause = deleteMatch[2];
            const filterRow = parseWhereClause(whereClause);
            let affectedRows = 0;

            const initialRowCount = tableData.rows.length;
            tableData.rows = tableData.rows.filter(row => {
              if (filterRow(row, tableData.headers)) {
                return false; 
              }
              return true;
            });
            affectedRows = initialRowCount - tableData.rows.length;
            
            const message = `${affectedRows} row(s) affected.`;
            messages.push(message);
            lastResult = { headers: ["Status"], rows: [[message]] };

          } else if (alterTableMatch) {
            if (!newCurrentDb) throw new Error("No database selected");
            const tableName = alterTableMatch[1];
            const alterClause = alterTableMatch[2].trim();
        
            if (!tempDatabases[newCurrentDb].tablesSchemas[tableName]) {
              throw new Error(`Table '${tableName}' doesn't exist.`);
            }
        
            const addColumnMatch = alterClause.match(/^add\s+(?:column\s+)?(["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?)\s+(.*)/i);
            const dropColumnMatch = alterClause.match(/^(?:drop\s+column|drop)\s+(["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?)/i);
            const modifyColumnMatch = alterClause.match(/^(?:modify\s+column|modify|alter\s+column|alter)\s+(["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?)\s+(.*)/i);
            const changeColumnMatch = alterClause.match(/^(?:change\s+column|change)\s+["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?\s+["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?\s+(.*)/i);
            const renameToMatch = alterClause.match(/^rename\s+(?:to|as)\s+["`]?([a-zA-Z_][a-zA-Z0-9_]*)["`]?/i);

            if (renameToMatch) {
              const newTableName = renameToMatch[1];
              if (tempDatabases[newCurrentDb].tablesData[newTableName]) {
                  throw new Error(`Table '${newTableName}' already exists.`);
              }
              tempDatabases[newCurrentDb].tablesData[newTableName] = tempDatabases[newCurrentDb].tablesData[tableName];
              delete tempDatabases[newCurrentDb].tablesData[tableName];
              tempDatabases[newCurrentDb].tablesSchemas[newTableName] = tempDatabases[newCurrentDb].tablesSchemas[tableName];
              delete tempDatabases[newCurrentDb].tablesSchemas[tableName];
              const message = `Table '${tableName}' renamed to '${newTableName}'.`;
              messages.push(message);
              lastResult = { headers: ["Status"], rows: [[message]] };

            } else if (addColumnMatch) {
              const columnName = addColumnMatch[2].replace(/["`]/g, '');
              const columnDefinition = addColumnMatch[3];
              const tableSchema = tempDatabases[newCurrentDb].tablesSchemas[tableName];

              if (tableSchema.rows.some(r => r[0].toLowerCase() === columnName.toLowerCase())) {
                throw new Error(`Column '${columnName}' already exists in table '${tableName}'.`);
              }
              
              const newDefMatch = columnDefinition.trim().match(/^([a-zA-Z_][a-zA-Z0-9_]*(?:\(\s*\d+(?:\s*,\s*\d+)?\s*\))?)(.*)$/s);
              if (!newDefMatch) {
                throw new Error(`Invalid column definition for add: "${columnDefinition}"`);
              }
              const [, newType, restStr] = newDefMatch;

              const rest = restStr.trim();
              const lowerRest = rest.toLowerCase();

              const defaultMatch = rest.match(/default\s+((?:'(?:[^']|'')*'|"(?:[^"]|"")*"|current_timestamp(?:\(\))?|[^ ,]+))/i);
              let defaultValue: string|number = lowerRest.includes('not null') ? 'NULL' : 'NULL';
              if (defaultMatch) {
                defaultValue = defaultMatch[1];
                if ((defaultValue.startsWith("'") && defaultValue.endsWith("'"))) {
                    defaultValue = defaultValue.slice(1, -1).replace(/''/g, "'");
                } else if (defaultValue.startsWith('"') && defaultValue.endsWith('"')) {
                    defaultValue = defaultValue.slice(1, -1).replace(/""/g, '"');
                }
              }

              const finalDefault = `${defaultValue}${lowerRest.includes('not null') ? ' (NOT NULL)' : ''}`;

              tableSchema.rows.push([columnName, newType.trim().toUpperCase(), '', finalDefault, '']);
        
              const tableData = tempDatabases[newCurrentDb].tablesData[tableName];
              tableData.headers.push(columnName);
              const valueForExistingRows = lowerRest.includes('not null') ? defaultValue : 'NULL';
              tableData.rows.forEach(row => row.push(valueForExistingRows === 'NULL' ? "NULL" : valueForExistingRows));
        
              const message = `Table '${tableName}' altered, column '${columnName}' added.`;
              messages.push(message);
              lastResult = { headers: ["Status"], rows: [[message]] };

            } else if (dropColumnMatch) {
              const columnName = dropColumnMatch[2].replace(/["`]/g, '');
              const tableSchema = tempDatabases[newCurrentDb].tablesSchemas[tableName];
              const tableData = tempDatabases[newCurrentDb].tablesData[tableName];
        
              const columnIndex = tableData.headers.findIndex(h => h.toLowerCase() === columnName.toLowerCase());
              if (columnIndex === -1) {
                throw new Error(`Column '${columnName}' does not exist in table '${tableName}'.`);
              }
        
              tableData.headers.splice(columnIndex, 1);
              tableData.rows.forEach(row => row.splice(columnIndex, 1));
              
              tableSchema.rows = tableSchema.rows.filter(row => row[0].toLowerCase() !== columnName.toLowerCase());
        
              const message = `Table '${tableName}' altered, column '${columnName}' dropped.`;
              messages.push(message);
              lastResult = { headers: ["Status"], rows: [[message]] };

            } else if (modifyColumnMatch) {
              const columnName = modifyColumnMatch[2].replace(/["`]/g, '');
              const newDefinition = modifyColumnMatch[3];
              const tableSchema = tempDatabases[newCurrentDb].tablesSchemas[tableName];
        
              const columnSchemaRow = tableSchema.rows.find(row => row[0].toLowerCase() === columnName.toLowerCase());
              if (!columnSchemaRow) {
                throw new Error(`Column '${columnName}' does not exist in table '${tableName}'.`);
              }

              const newDefMatch = newDefinition.trim().match(/^([a-zA-Z_][a-zA-Z0-9_]*(?:\(\s*\d+(?:\s*,\s*\d+)?\s*\))?)(.*)$/s);
              if (!newDefMatch) {
                throw new Error(`Invalid column definition for modify: "${newDefinition}"`);
              }
              const [, newType, restStr] = newDefMatch;
              
              const rest = restStr.trim();
              const lowerRest = rest.toLowerCase();

              const defaultMatch = rest.match(/default\s+((?:'(?:[^']|'')*'|"(?:[^"]|"")*"|current_timestamp(?:\(\))?|[^ ,]+))/i);
              let defaultValue: string|number = lowerRest.includes('not null') ? 'NULL' : 'NULL';
              if (defaultMatch) {
                  defaultValue = defaultMatch[1];
                  if ((defaultValue.startsWith("'") && defaultValue.endsWith("'"))) {
                      defaultValue = defaultValue.slice(1, -1).replace(/''/g, "'");
                  } else if (defaultValue.startsWith('"') && defaultValue.endsWith('"')) {
                      defaultValue = defaultValue.slice(1, -1).replace(/""/g, '"');
                  }
              }
              
              const finalDefault = `${defaultValue}${lowerRest.includes('not null') ? ' (NOT NULL)' : ''}`;

              columnSchemaRow[1] = newType.trim().toUpperCase();
              columnSchemaRow[3] = finalDefault;
              
              const message = `Table '${tableName}' altered, column '${columnName}' modified.`;
              messages.push(message);
              lastResult = { headers: ["Status"], rows: [[message]] };

            } else if (changeColumnMatch) {
              const oldColumnName = changeColumnMatch[1].replace(/["`]/g, '');
              const newColumnName = changeColumnMatch[2].replace(/["`]/g, '');
              const newDefinition = changeColumnMatch[3];

              const tableSchema = tempDatabases[newCurrentDb].tablesSchemas[tableName];
              const tableData = tempDatabases[newCurrentDb].tablesData[tableName];

              if (tableSchema.rows.some(r => r[0].toLowerCase() === newColumnName.toLowerCase() && r[0].toLowerCase() !== oldColumnName.toLowerCase())) {
                  throw new Error(`Column '${newColumnName}' already exists in table '${tableName}'.`);
              }

              const columnIndex = tableData.headers.findIndex(h => h.toLowerCase() === oldColumnName.toLowerCase());
              if (columnIndex === -1) {
                  throw new Error(`Column '${oldColumnName}' does not exist in table '${tableName}'.`);
              }
              tableData.headers[columnIndex] = newColumnName;

              const columnSchemaRow = tableSchema.rows.find(row => row[0].toLowerCase() === oldColumnName.toLowerCase());
              if (!columnSchemaRow) {
                  throw new Error(`Column schema for '${oldColumnName}' not found.`);
              }
              
              const newDefMatch = newDefinition.trim().match(/^([a-zA-Z_][a-zA-Z0-9_]*(?:\(\s*\d+(?:\s*,\s*\d+)?\s*\))?)(.*)$/s);
              if (!newDefMatch) {
                throw new Error(`Invalid column definition for change: "${newDefinition}"`);
              }
              const [, newType, restStr] = newDefMatch;
              
              const rest = restStr.trim();
              const lowerRest = rest.toLowerCase();

              const defaultMatch = rest.match(/default\s+((?:'(?:[^']|'')*'|"(?:[^"]|"")*"|current_timestamp(?:\(\))?|[^ ,]+))/i);
              let defaultValue: string|number = lowerRest.includes('not null') ? 'NULL' : 'NULL';
              if (defaultMatch) {
                  defaultValue = defaultMatch[1];
                  if ((defaultValue.startsWith("'") && defaultValue.endsWith("'"))) {
                      defaultValue = defaultValue.slice(1, -1).replace(/''/g, "'");
                  } else if (defaultValue.startsWith('"') && defaultValue.endsWith('"')) {
                      defaultValue = defaultValue.slice(1, -1).replace(/""/g, '"');
                  }
              }
              
              const finalDefault = `${defaultValue}${lowerRest.includes('not null') ? ' (NOT NULL)' : ''}`;
              
              columnSchemaRow[0] = newColumnName;
              columnSchemaRow[1] = newType.trim().toUpperCase();
              columnSchemaRow[3] = finalDefault;

              const message = `Table '${tableName}' altered, column '${oldColumnName}' changed to '${newColumnName}'.`;
              messages.push(message);
              lastResult = { headers: ["Status"], rows: [[message]] };

            } else {
              throw new Error(`Unsupported ALTER TABLE clause: ${alterClause}`);
            }
          } else if (dropTableMatch) {
            if (!newCurrentDb) throw new Error("No database selected");
            const tableName = dropTableMatch[1];
            const ifExists = dropTableMatch[0].includes('if exists');
            if (!(tableName in tempDatabases[newCurrentDb].tablesSchemas)) {
              if (ifExists) {
                  const message = `Table '${tableName}' does not exist, statement skipped.`;
                  messages.push(message);
                  lastResult = { headers: ["Status"], rows: [[message]] };
              } else {
                throw new Error(`Table '${tableName}' doesn't exist.`);
              }
            } else {
                delete tempDatabases[newCurrentDb].tablesSchemas[tableName];
                delete tempDatabases[newCurrentDb].tablesData[tableName];
                
                const message = `Table '${tableName}' dropped successfully.`;
                messages.push(message);
                lastResult = { headers: ["Status"], rows: [[message]] };
            }
          
          } else if (truncateTableMatch) {
              if (!newCurrentDb) throw new Error("No database selected");
              const tableName = truncateTableMatch[1];
              if (!tempDatabases[newCurrentDb].tablesData[tableName]) {
                  throw new Error(`Table '${tableName}' doesn't exist.`);
              }
              const rowCount = tempDatabases[newCurrentDb].tablesData[tableName].rows.length;
              tempDatabases[newCurrentDb].tablesData[tableName].rows = [];
              const message = `Table '${tableName}' truncated. ${rowCount} rows deleted.`;
              messages.push(message);
              lastResult = { headers: ["Status"], rows: [[message]] };

          } else if (renameTableMatch) {
            if (!newCurrentDb) throw new Error("No database selected");
            const oldTableName = renameTableMatch[1];
            const newTableName = renameTableMatch[2];
            if (!tempDatabases[newCurrentDb].tablesData[oldTableName]) {
                throw new Error(`Table '${oldTableName}' doesn't exist.`);
            }
            if (tempDatabases[newCurrentDb].tablesData[newTableName]) {
                throw new Error(`Table '${newTableName}' already exists.`);
            }
            
            tempDatabases[newCurrentDb].tablesData[newTableName] = tempDatabases[newCurrentDb].tablesData[oldTableName];
            delete tempDatabases[newCurrentDb].tablesData[oldTableName];
            
            tempDatabases[newCurrentDb].tablesSchemas[newTableName] = tempDatabases[newCurrentDb].tablesSchemas[oldTableName];
            delete tempDatabases[newCurrentDb].tablesSchemas[oldTableName];
            
            const message = `Table '${oldTableName}' renamed to '${newTableName}'.`;
            messages.push(message);
            lastResult = { headers: ["Status"], rows: [[message]] };

          } else if (updateMatch) {
            if (!newCurrentDb) throw new Error("No database selected");
            const tableName = updateMatch[1];
            const tableData = tempDatabases[newCurrentDb].tablesData[tableName];
            if (!tableData) {
              throw new Error(`Table '${tableName}' doesn't exist.`);
            }
          
            const setClause = updateMatch[2];
            const whereClause = updateMatch[3];
          
            const setPairs = setClause.split(',').map(pair => {
              const [key, value] = pair.split('=').map(p => p.trim());
              const cleanedKey = key.replace(/["`]/g, '');
              let cleanedValue: string | number = value;
              if ((value.startsWith("'") && value.endsWith("'")) || (value.startsWith('"') && value.endsWith('"'))) {
                cleanedValue = value.slice(1, -1);
              } else {
                const num = Number(value);
                cleanedValue = isNaN(num) || value === '' ? value : num;
              }
              return { key: cleanedKey, value: cleanedValue };
            });
          
            const headerIndicesToUpdate: { index: number, value: string | number }[] = [];
            for (const pair of setPairs) {
              const headerIndex = tableData.headers.findIndex(h => h.toLowerCase() === pair.key.toLowerCase());
              if (headerIndex === -1) {
                throw new Error(`Unknown column '${pair.key}' in '${tableName}'.`);
              }
              headerIndicesToUpdate.push({ index: headerIndex, value: pair.value });
            }
          
            let affectedRows = 0;
            const filterRow = parseWhereClause(whereClause);
          
            for (let i = 0; i < tableData.rows.length; i++) {
              if (filterRow(tableData.rows[i], tableData.headers)) {
                for (const update of headerIndicesToUpdate) {
                  tableData.rows[i][update.index] = update.value;
                }
                affectedRows++;
              }
            }
            
            const message = `${affectedRows} row(s) affected.`;
            messages.push(message);
            lastResult = { headers: ["Status"], rows: [[message]] };

          } else if (createTableMatch) {
            if (!newCurrentDb) throw new Error("No database selected");
            const tableName = createTableMatch[1];
            const ifNotExists = createTableMatch[0].includes('if not exists');
            if (tableName in tempDatabases[newCurrentDb].tablesSchemas) {
               if (ifNotExists) {
                  const message = `Table '${tableName}' already exists, statement skipped.`;
                  messages.push(message);
                  lastResult = { headers: ["Status"], rows: [[message]] };
               } else {
                 throw new Error(`Table '${tableName}' already exists.`);
               }
            } else {
                const columnsPart = createTableMatch[2];

                const definitions: string[] = [];
                let currentDef = '';
                let parenDepth = 0;
                for (const char of columnsPart) {
                    if (char === '(') parenDepth++;
                    if (char === ')') parenDepth--;
                    if (char === ',' && parenDepth === 0) {
                        definitions.push(currentDef.trim());
                        currentDef = '';
                    } else {
                        currentDef += char;
                    }
                }
                definitions.push(currentDef.trim());

                const columnDefs = definitions.filter(d => d && !/^\s*(primary|constraint|foreign|unique|check|key)/i.test(d));
                const tableConstraints = definitions.filter(d => d && /^\s*(primary|constraint|foreign|unique|check|key)/i.test(d));

                const newSchemaRowsData = columnDefs.map(colStr => {
                  const match = colStr.match(/^(["`]?\w+["`]?)\s+([a-zA-Z_][a-zA-Z0-9_]*(?:\(\s*\d+(?:\s*,\s*\d+)?\s*\))?)/i);
                  if (!match) {
                      throw new Error(`Invalid column definition: "${colStr}"`);
                  }
                  const [, name, type] = match;
                  
                  const restStr = colStr.substring(match[0].length);
                  const rest = restStr.trim();
                  const lowerRest = rest.toLowerCase();

                  const isNotNull = lowerRest.includes('not null');

                  const defaultMatch = rest.match(/default\s+((?:'(?:[^']|'')*'|"(?:[^"]|"")*"|current_timestamp(?:\(\))?|[^ ,]+))/i);
                  let defaultValue: string|number = isNotNull ? '' : 'NULL';
                  if (defaultMatch) {
                      defaultValue = defaultMatch[1];
                      if ((defaultValue.startsWith("'") && defaultValue.endsWith("'"))) {
                          defaultValue = defaultValue.slice(1, -1).replace(/''/g, "'");
                      } else if (defaultValue.startsWith('"') && defaultValue.endsWith('"')) {
                          defaultValue = defaultValue.slice(1, -1).replace(/""/g, '"');
                      }
                  }

                  const finalDefault = `${defaultValue}${isNotNull ? ' (NOT NULL)' : ''}`;

                  return {
                      Field: name.replace(/["`]/g, ''),
                      Type: type ? type.trim().toUpperCase() : '',
                      Key: '',
                      Default: finalDefault,
                      Extra: lowerRest.includes('auto_increment') ? 'auto_increment' : ''
                  };
                });

                tableConstraints.forEach(constraint => {
                  const pkMatch = constraint.match(/(?:primary\s+key|unique(?:\s+key)?)\s*\((.+?)\)/i);
                  if (pkMatch) {
                      const keyType = constraint.toLowerCase().includes('primary') ? 'PRI' : 'UNI';
                      const colNames = pkMatch[1].split(',').map(s => s.trim().replace(/["`]/g, ''));
                      colNames.forEach(colName => {
                          const colSchema = newSchemaRowsData.find(r => r.Field.toLowerCase() === colName.toLowerCase());
                          if (colSchema) {
                              if (colSchema.Key && colSchema.Key !== keyType) {
                                // Don't downgrade PRI to UNI
                              } else {
                                colSchema.Key = keyType;
                              }
                              if (keyType === 'PRI') {
                                if (!colSchema.Default.includes('NOT NULL')) {
                                    colSchema.Default = colSchema.Default.replace('NULL', '').trim() + ' (NOT NULL)';
                                }
                              }
                          }
                      });
                  }
                });

                newSchemaRowsData.forEach(col => {
                  const colStr = columnDefs.find(def => def.toLowerCase().startsWith(col.Field.toLowerCase()));
                  if (colStr) {
                    const restOfDef = colStr.substring(col.Field.length).trim();
                    const restOfDefLower = restOfDef.substring(col.Type.length).toLowerCase();
                    if (restOfDefLower.includes('primary key')) {
                        col.Key = 'PRI';
                        if (!col.Default.includes('NOT NULL')) {
                            col.Default = col.Default.replace('NULL', '').trim() + ' (NOT NULL)';
                        }
                    }
                     if (restOfDefLower.match(/unique(?:\s+key)?/)) {
                        if (!col.Key) col.Key = 'UNI';
                    }
                  }
                });


                const newSchemaHeaders = ["Field", "Type", "Key", "Default", "Extra"];
                const newSchemaRows = newSchemaRowsData.map(r => [r.Field, r.Type, r.Key, r.Default, r.Extra]);
                const newTableHeaders = newSchemaRowsData.map(r => r.Field);
                
                tempDatabases[newCurrentDb].tablesSchemas[tableName] = { headers: newSchemaHeaders, rows: newSchemaRows, isDescribe: true };
                tempDatabases[newCurrentDb].tablesData[tableName] = { headers: newTableHeaders, rows: [] };

                const message = `Table '${tableName}' created successfully.`;
                messages.push(message);
                lastResult = { headers: ["Status"], rows: [[message]] };
            }

          } else if (insertSetMatch) {
            if (!newCurrentDb) throw new Error("No database selected");
            const tableName = insertSetMatch[1];
            const tableData = tempDatabases[newCurrentDb].tablesData[tableName];
            if (!tableData) {
                throw new Error(`Table '${tableName}' doesn't exist.`);
            }
            const setClause = insertSetMatch[2];
            const setPairs = setClause.split(',').map(pair => {
                const [key, value] = pair.split('=').map(p => p.trim());
                const cleanedKey = key.replace(/["`]/g, '');
                let cleanedValue: string | number = value;
                if ((value.startsWith("'") && value.endsWith("'")) || (value.startsWith('"') && value.endsWith('"'))) {
                    cleanedValue = value.slice(1, -1);
                } else {
                    const num = Number(value);
                    cleanedValue = isNaN(num) || value === '' ? value : num;
                }
                return { key: cleanedKey, value: cleanedValue };
            });
    
            const newRow = new Array(tableData.headers.length).fill("NULL");
            for (const pair of setPairs) {
                const headerIndex = tableData.headers.findIndex(h => h.toLowerCase() === pair.key.toLowerCase());
                if (headerIndex === -1) {
                    throw new Error(`Unknown column '${pair.key}' in '${tableName}'.`);
                }
                newRow[headerIndex] = pair.value;
            }
            
            tableData.rows.push(newRow);
            
            const message = `1 row(s) affected.`;
            messages.push(message);
            lastResult = { headers: ["Status"], rows: [[message]] };

          } else if (insertMatch) {
              if (!newCurrentDb) throw new Error("No database selected");
              const tableName = insertMatch[1]
              const tableData = tempDatabases[newCurrentDb].tablesData[tableName]
              if (!tableData) {
                throw new Error(`Table '${tableName}' doesn't exist.`)
              }
      
              const columnListStr = insertMatch[2]
              const valuesGroupsStr = insertMatch[3]

              const valuesGroups: string[] = []
              let parenBalance = 0
              let groupStart = -1
              let inString = false;

              for (let i = 0; i < valuesGroupsStr.length; i++) {
                const char = valuesGroupsStr[i]

                if (char === "'") {
                    inString = !inString;
                }

                if (!inString) {
                    if (char === '(') {
                      if (parenBalance === 0) {
                        groupStart = i
                      }
                      parenBalance++
                    } else if (char === ')') {
                      parenBalance--
                      if (parenBalance === 0 && groupStart !== -1) {
                        valuesGroups.push(valuesGroupsStr.substring(groupStart, i + 1))
                        groupStart = -1
                      }
                    }
                }
              }

              if (valuesGroups.length === 0) {
                  throw new Error("Invalid VALUES clause in INSERT statement.");
              }
      
              let rowsAdded = 0
              const headers = tableData.headers
              
              for (const group of valuesGroups) {
                const valuesStr = group.slice(1, -1)
                const values = parseSqlValues(valuesStr)
        
                let finalRow: (string|number)[] = new Array(headers.length).fill("NULL");
        
                if (columnListStr) {
                  const columns = columnListStr.split(',').map(c => c.trim().replace(/["`]/g, ''))
                  if (columns.length !== values.length) {
                    throw new Error(`Column count (${columns.length}) does not match value count (${values.length}).`)
                  }
                  columns.forEach((colName, index) => {
                    const headerIndex = headers.findIndex(h => h.toLowerCase() === colName.toLowerCase())
                    if (headerIndex === -1) {
                      throw new Error(`Unknown column '${colName}' in '${tableName}'.`)
                    }
                    finalRow[headerIndex] = values[index]
                  })
                } else {
                  if (values.length !== headers.length) {
                    throw new Error(`Column count (${headers.length}) does not match value count (${values.length}).`)
                  }
                  finalRow = values
                }
        
                tableData.rows.push(finalRow)
                rowsAdded++
              }
              
              const message = `${rowsAdded} row(s) affected.`
              messages.push(message)
              lastResult = { headers: ["Status"], rows: [[message]] }

          } else if (describeMatch) {
            if (!newCurrentDb) throw new Error("No database selected");
            const tableName = describeMatch[1]
            if (tableName in tempDatabases[newCurrentDb].tablesSchemas) {
              lastResult = tempDatabases[newCurrentDb].tablesSchemas[tableName]
              messages.push(`DESCRIBE on table '${tableName}' successful.`)
            } else {
              throw new Error(`Table '${tableName}' doesn't exist.`)
            }
          } else if (selectMatch) {
            if (!newCurrentDb) throw new Error("No database selected");
            const columnsStr = selectMatch[1].trim()
            const tableName = selectMatch[2]
            const whereClause = selectMatch[3]
            const orderByClause = selectMatch[4];
            const limitClause = selectMatch[5];
            
            if (tableName in tempDatabases[newCurrentDb].tablesData) {
              const tableData = tempDatabases[newCurrentDb].tablesData[tableName]
              const filterRow = parseWhereClause(whereClause)
              
              let selectedRows = tableData.rows.filter(row => filterRow(row, tableData.headers));

              if (orderByClause) {
                const [orderByCol, orderByDir = 'asc'] = orderByClause.trim().split(/\s+/);
                const colIndex = tableData.headers.findIndex(h => h.toLowerCase() === orderByCol.toLowerCase().replace(/["`]/g, ''));
                if (colIndex === -1) {
                    throw new Error(`Unknown column '${orderByCol}' in ORDER BY clause.`);
                }
                selectedRows.sort((a, b) => {
                    const valA = a[colIndex];
                    const valB = b[colIndex];
                    let comparison = 0;
                    if (valA > valB) {
                        comparison = 1;
                    } else if (valA < valB) {
                        comparison = -1;
                    }
                    return orderByDir.toLowerCase() === 'desc' ? comparison * -1 : comparison;
                });
              }

              if (limitClause) {
                  selectedRows = selectedRows.slice(0, parseInt(limitClause, 10));
              }

              if (columnsStr.toLowerCase() === 'count(*)') {
                lastResult = { headers: ['COUNT(*)'], rows: [[selectedRows.length]] };
              } else if (columnsStr === '*') {
                  lastResult = { headers: [...tableData.headers], rows: selectedRows };
              } else {
                  const selectedColumns = columnsStr.split(',').map(c => c.trim().replace(/["`]/g, ''));
                  const newHeaders = selectedColumns;
                  const newRows = selectedRows.map(row => {
                      const newRow: (string|number)[] = [];
                      selectedColumns.forEach(colName => {
                          const index = tableData.headers.findIndex(h => h.toLowerCase() === colName.toLowerCase());
                          if (index === -1) {
                              throw new Error(`Unknown column '${colName}' in select list.`);
                          }
                          newRow.push(row[index]);
                      });
                      return newRow;
                  });
                  lastResult = { headers: newHeaders, rows: newRows };
              }
              messages.push(`SELECT on table '${tableName}' successful.`)
            } else {
              throw new Error(`Table '${tableName}' doesn't exist.`)
            }
          } else if (lowerCaseQuery.includes("error")) {
            throw new Error("Syntax error near 'error' keyword.")
          } else {
            const message = `Query executed successfully.`
            messages.push(message)
            lastResult = { headers: ["Status"], rows: [[message]] }
          }
        }
        
        setDatabases(tempDatabases)
        if (newCurrentDb !== currentDatabase) {
          setCurrentDatabase(newCurrentDb);
        }
        setResults(lastResult)

        try {
          localStorage.setItem("schemax-databases", JSON.stringify(tempDatabases))
          if (newCurrentDb) {
            localStorage.setItem("schemax-current-database", newCurrentDb)
          } else {
            localStorage.removeItem("schemax-current-database")
          }
        } catch (e) {
          console.error("Failed to write to localStorage", e)
        }

      } catch (e: any) {
        const errorMessage = e.message || "An unknown error occurred."
        setError(errorMessage)
        toast({
          variant: "destructive",
          title: "Query Error",
          description: errorMessage,
        })
      } finally {
        setIsLoading(false)
      }
    }, 1000)
  }
  
  const handleClearHistory = () => {
    setHistory([])
    try {
      localStorage.removeItem('schemax-history')
    } catch (e) {
      console.error("Failed to clear history from localStorage", e)
    }
    toast({ title: "History Cleared" })
  }

  const formatSchemaForPrompt = (db: DatabaseStructure, dbName: string | null): string => {
    if (!dbName || !db[dbName]) {
      return "No database selected or schema available.";
    }
    const schema = db[dbName].tablesSchemas;
    if (Object.keys(schema).length === 0) {
      return "The database is empty.";
    }

    let schemaString = "";
    for (const tableName in schema) {
      const tableSchema = schema[tableName];
      const columns = tableSchema.rows.map(row => {
        let colDef = `\`${row[0]}\` ${row[1]}`;
        if (String(row[2]).toUpperCase() === 'PRI') colDef += ' PRIMARY KEY';
        if (String(row[3]).includes('NOT NULL')) colDef += ' NOT NULL';
        if (String(row[4]).toLowerCase().includes('auto_increment')) colDef += ' AUTO_INCREMENT';
        return `  ${colDef}`;
      }).join(',\n');
      
      schemaString += `CREATE TABLE \`${tableName}\` (\n${columns}\n);\n\n`;
    }
    return schemaString.trim();
  };

  const handleAiQuery = async (userPrompt: string) => {
    setIsAiLoading(true);
    try {
      if (!currentDatabase) {
        toast({
          variant: "destructive",
          title: "No Database Selected",
          description: "Please select a database before using SchemAI.",
        });
        return;
      }
  
      const dbSchema = formatSchemaForPrompt(databases, currentDatabase);
      
      const response = await generateSql({ userPrompt, dbSchema });
  
      if (!response || !response.sqlQuery) {
        throw new Error("AI did not return a query.");
      }
      
      const { sqlQuery } = response;
      setQuery(sqlQuery);
      handleExecuteQuery(sqlQuery);
  
    } catch (e: any) {
      console.error("AI query failed", e);
      toast({
        variant: "destructive",
        title: "SchemAI Error",
        description: e.message || "Could not generate SQL query.",
      });
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleAnalyzeQuery = async () => {
    const editor = queryEditorRef.current;
    const selectedQuery = editor && editor.selectionStart !== editor.selectionEnd
      ? editor.value.substring(editor.selectionStart, editor.selectionEnd)
      : query;
  
    if (!selectedQuery.trim()) {
      toast({ variant: "destructive", title: "Empty Query", description: "Cannot analyze an empty query." });
      return;
    }
  
    setIsAnalyzing(true);
    setError(null);
    setResults(null);
    setQueryAnalysis(null);
    setMobileView('results');
  
    try {
      const dbSchema = currentDatabase ? formatSchemaForPrompt(databases, currentDatabase) : "No database selected.";
      const response = await analyzeSql({ sqlQuery: selectedQuery, dbSchema });
      
      if (!response) {
        throw new Error("AI did not return an analysis.");
      }
      
      setQueryAnalysis(response);
  
    } catch (e: any) {
      console.error("AI analysis failed", e);
      setError(e.message || "Could not analyze SQL query.");
      toast({
        variant: "destructive",
        title: "Analysis Error",
        description: e.message || "Could not analyze SQL query.",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };


  const databaseSidebarData = useMemo(() => {
    return Object.entries(databases).reduce((acc, [dbName, dbContent]) => {
        acc[dbName] = { tableNames: Object.keys(dbContent.tablesSchemas).sort() };
        return acc;
    }, {} as {[dbName: string]: {tableNames: string[]}})
  }, [databases]);

  const commonQueryEditorProps = {
    ref: queryEditorRef,
    query,
    setQuery,
    onExecute: handleExecuteQuery,
    onAnalyze: handleAnalyzeQuery,
    isLoading: isLoading || isAiLoading,
    isAnalyzing,
  }

  const commonResultsPanelProps = {
    results,
    queryAnalysis,
    error,
    isLoading: isLoading || isAiLoading || isAnalyzing,
  }

  const commonSidePanelProps = {
    history,
    onSelectQuery: setQuery,
    onClearHistory: handleClearHistory,
  }

  if (isAppLoading) {
    return <Loader progress={loadingProgress} launching={isLaunching} fadingOut={isFadingOut} />;
  }

  return (
    <>
      {isAiHelpOpen && <div className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm" />}
      <div className="flex h-screen w-full flex-col">
        <Header />
        <main className="flex-1 overflow-hidden">
          {/* Desktop Layout */}
          <div className="h-full hidden md:flex">
            <div className="w-[220px] shrink-0 border-r animate-border-glow">
              <DatabaseSidebar databases={databaseSidebarData} currentDatabase={currentDatabase} />
            </div>
            <ResizablePanelGroup direction="horizontal" className="h-full">
              <ResizablePanel defaultSize={50} minSize={25}>
                <ResizablePanelGroup direction="vertical">
                  <ResizablePanel defaultSize={60} minSize={20}>
                    <QueryEditorPanel {...commonQueryEditorProps} />
                  </ResizablePanel>
                  <ResizableHandle withHandle className="animate-bg-glow" />
                  <ResizablePanel defaultSize={40} minSize={20}>
                    <SidePanel {...commonSidePanelProps} />
                  </ResizablePanel>
                </ResizablePanelGroup>
              </ResizablePanel>
              <ResizableHandle withHandle className="animate-bg-glow" />
              <ResizablePanel defaultSize={50} minSize={25}>
                <ResultsPanel {...commonResultsPanelProps} />
              </ResizablePanel>
            </ResizablePanelGroup>
          </div>
          
          {/* Mobile Layout */}
          <div className="flex h-full flex-col md:hidden">
              <div className="flex items-center justify-between p-2 border-b bg-muted/50">
                  {mobileView === 'editor' ? (
                      <Button onClick={() => setMobileView('results')} variant="outline" size="sm" disabled={!results && !error}>
                          <Table className="mr-2 h-4 w-4" /> View Results
                      </Button>
                  ) : (
                      <Button onClick={() => setMobileView('editor')} variant="outline" size="sm">
                          <Terminal className="mr-2 h-4 w-4" /> View Editor
                      </Button>
                  )}
                  <Sheet>
                      <SheetTrigger asChild>
                          <Button variant="outline" size="icon" className="h-9 w-9">
                            <Database className="h-4 w-4" />
                            <span className="sr-only">Open Navigator</span>
                          </Button>
                      </SheetTrigger>
                      <SheetContent side="right" className="p-0 w-3/4 sm:max-w-sm">
                        <DatabaseSidebar databases={databaseSidebarData} currentDatabase={currentDatabase} />
                      </SheetContent>
                  </Sheet>
              </div>
              <div className="flex-1 overflow-y-auto">
                  {mobileView === 'editor' ? (
                      <QueryEditorPanel {...commonQueryEditorProps} />
                  ) : (
                      <ResultsPanel {...commonResultsPanelProps} />
                  )}
              </div>
          </div>
        </main>
        <AIHelpBox
          onQuerySubmit={handleAiQuery}
          isLoading={isAiLoading}
          isOpen={isAiHelpOpen}
          onOpenChange={setIsAiHelpOpen}
        />
      </div>
    </>
  )
}
