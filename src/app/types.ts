export type QueryResult = {
  headers: string[]
  rows: (string | number)[][]
  isDescribe?: boolean
}

export type QueryAnalysis = {
  explanation: string;
  suggestions: string;
}
