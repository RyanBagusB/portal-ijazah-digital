import { useId } from 'react'

export default function useFieldId(providedId) {
  const reactId = useId()
  return providedId || `field-${reactId}`
}
