import useFieldId from './utils/useFieldId'
import InputGroup from './InputGroup'
import TextInput from './fields/TextInput'
import PasswordInput from './fields/PasswordInput'
import Textarea from './fields/Textarea'
import Select from './fields/Select'
import Checkbox from './fields/Checkbox'

export default function FormField({
  as = 'text',
  id,
  label,
  helperText,
  error,
  required,
  options,
  ...props
}) {
  const fieldId = useFieldId(id)
  const helperId = `${fieldId}-helper`
  const errorId = `${fieldId}-error`

  const describedBy = error
    ? errorId
    : helperText
      ? helperId
      : undefined

  const commonProps = {
    id: fieldId,
    error,
    required,
    describedBy,
    ...props,
  }

  const renderField = () => {
    switch (as) {
      case 'password':
        return <PasswordInput {...commonProps} />

      case 'textarea':
        return <Textarea {...commonProps} />

      case 'select':
        return <Select {...commonProps} options={options || []} />

      case 'checkbox':
        return <Checkbox id={fieldId} label={label} {...props} />

      default:
        return <TextInput {...commonProps} type={as} />
    }
  }

  if (as === 'checkbox') return renderField()

  return (
    <InputGroup
      label={label}
      htmlFor={fieldId}
      required={required}
      helperText={helperText}
      error={error}
      helperId={helperId}
      errorId={errorId}
    >
      {renderField()}
    </InputGroup>
  )
}
