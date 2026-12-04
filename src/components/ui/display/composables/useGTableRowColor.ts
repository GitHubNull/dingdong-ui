const colorMap: Record<string, string> = {
  '#ff4444': 'bg-red-50 border-l-4 border-red-400',
  '#44ff44': 'bg-green-50 border-l-4 border-green-400',
  '#4444ff': 'bg-blue-50 border-l-4 border-blue-400',
  '#ffff44': 'bg-yellow-50 border-l-4 border-yellow-400'
}

export function useGTableRowColor() {
  const getRowColorClass = (record: any): string => colorMap[record?.color] ?? ''
  const getRowColorStyle = (record: any): Record<string, string> => {
    if (!record?.color || colorMap[record.color]) return {}
    return { backgroundColor: `${record.color}20`, borderLeft: `4px solid ${record.color}` }
  }
  return { getRowColorClass, getRowColorStyle }
}
