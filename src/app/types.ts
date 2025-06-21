export type QueryResult = {
  headers: string[]
  rows: (string | number)[][]
}

export type SavedQuery = {
  name: string
  query: string
}
