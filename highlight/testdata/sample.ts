import { a } from 'mod' // note
export async function load(id: string, n = 3): Promise<void> {
  const text = `row ${a.name} of ${n + 1}`
  if (text === "x" && !/^a+$/g.test(text)) return null
  /* block
     still */ let total: number = new Date().getTime()
}
