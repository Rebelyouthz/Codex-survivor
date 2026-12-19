/** The standalone edition carries its clips and rigs in the document. */
export function mediaFile(name: string) {
  return (window as Window & { zeroMedia?: Record<string, string> }).zeroMedia?.[name] ?? './media/' + name
}
