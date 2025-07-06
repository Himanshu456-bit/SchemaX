
"use client"

import { Database, Folder, Table, Network } from "lucide-react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

interface DatabaseSidebarProps {
  databases: {
    [dbName: string]: {
      tableNames: string[]
    }
  };
  currentDatabase: string | null;
}

export function DatabaseSidebar({ databases, currentDatabase }: DatabaseSidebarProps) {
  const sortedDbNames = Object.keys(databases).sort();

  return (
    <div className="flex h-full flex-col">
      <div className="p-2 flex items-center justify-between border-b">
        <h2 className="text-lg font-semibold px-2 font-headline flex items-center gap-2">
          <Network className="h-5 w-5 text-foreground" />
          <span>Navigator</span>
        </h2>
      </div>
      <div className="flex-1 p-2">
        {sortedDbNames.length > 0 ? (
          <Accordion type="multiple" defaultValue={currentDatabase ? [currentDatabase] : []} className="w-full">
            {sortedDbNames.map((dbName) => (
              <AccordionItem value={dbName} key={dbName} className="border-b-0">
                <AccordionTrigger className={`font-semibold text-base py-2 hover:no-underline rounded-md px-2 ${dbName === currentDatabase ? 'bg-foreground text-background dark:bg-primary/10 dark:text-primary' : ''}`}>
                  <div className="flex items-center gap-2">
                    <Database className="h-4 w-4" />
                    <span>{dbName}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pt-1">
                  <Accordion type="single" collapsible defaultValue="tables" className="w-full">
                    <AccordionItem value="tables" className="border-b-0">
                      <AccordionTrigger className="py-2 hover:no-underline font-normal">
                        <div className="flex items-center gap-2 pl-4">
                          <Folder className="h-4 w-4" />
                          <span>Tables ({databases[dbName].tableNames.length})</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="pl-10 space-y-1 pt-2">
                        {databases[dbName].tableNames.map((table) => (
                          <div key={table} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground cursor-pointer p-1.5 rounded-md hover:bg-muted/80">
                            <Table className="h-4 w-4" />
                            <span>{table}</span>
                          </div>
                        ))}
                        {databases[dbName].tableNames.length === 0 && (
                          <p className="text-sm text-muted-foreground ml-1">No tables.</p>
                        )}
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <p className="p-4 text-center text-muted-foreground">No databases found. Create one to get started!</p>
        )}
      </div>
    </div>
  )
}
