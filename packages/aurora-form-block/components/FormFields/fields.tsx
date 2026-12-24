import type { ComponentType } from 'react';
import {
  parseDate,
  parseTime,
  type CalendarDate,
  type CalendarDateTime,
  type Time,
} from '@internationalized/date';
import { useTranslation } from 'react-i18next';
import {
  parseDateValue,
  serializeDateValue,
  type DateValue,
} from '@plone/form-block';
import {
  Checkbox,
  CheckboxGroup,
  DatePicker,
  DateTimePicker,
  MultiSelect,
  NumberField,
  Radio,
  RadioGroup,
  Select,
  TextAreaField,
  TextField,
  TimeField,
} from '@plone/quanta';
import {
  FileWidget,
  type FileValue,
} from '@plone/cmsui/components/FileWidget/FileWidget';
import {
  asList,
  asText,
  attempt,
  emptyToUndefined,
  getOptions,
  staticHTML,
} from '../../helpers/shared/fields';
import { useIsHydrated } from '../../helpers/shared/useIsHydrated';
import type { FormFieldProps } from './types';

/** A checkbox group with more choices than this is a select. */
export const MAX_CHECKBOXES = 5;

/** The props that every Quanta field takes the same way. */
const common = ({
  id,
  field,
  isRequired,
  isDisabled,
  errorMessage,
}: FormFieldProps) => ({
  name: id,
  label: field.title,
  description: field.description,
  isRequired,
  isDisabled,
  isInvalid: !!errorMessage,
  errorMessage,
  // The form checks the values itself, and says what is wrong in the
  // language of the visitor.
  validationBehavior: 'aria' as const,
});

const TextInput = ({ type, ...props }: FormFieldProps & { type?: 'email' }) => (
  <TextField
    {...common(props)}
    type={type}
    autoComplete={type}
    placeholder={props.field.placeholder}
    value={asText(props.value)}
    onChange={(value) => props.onChange(emptyToUndefined(value))}
  />
);

export const Text = (props: FormFieldProps) => <TextInput {...props} />;
export const Email = (props: FormFieldProps) => (
  <TextInput {...props} type="email" />
);

export const Textarea = (props: FormFieldProps) => (
  <TextAreaField
    {...common(props)}
    placeholder={props.field.placeholder}
    value={asText(props.value)}
    onChange={(value) => props.onChange(emptyToUndefined(value))}
  />
);

export const Number = (props: FormFieldProps) => (
  <NumberField
    {...common(props)}
    placeholder={props.field.placeholder}
    // The number as the visitor types it: no rounding to three decimals.
    formatOptions={{ maximumFractionDigits: 20 }}
    value={
      props.value === undefined || props.value === ''
        ? NaN
        : globalThis.Number(props.value)
    }
    onChange={(value) =>
      props.onChange(globalThis.Number.isNaN(value) ? undefined : value)
    }
  />
);

export const Choice = (props: FormFieldProps) => {
  const { t } = useTranslation();
  return (
    <Select
      {...common(props)}
      placeholder={t('formBlock.select')}
      items={getOptions(props.field)}
      selectedKey={asText(props.value) || null}
      onSelectionChange={(key) => props.onChange(key ?? undefined)}
    />
  );
};

export const Radios = (props: FormFieldProps) => (
  <RadioGroup
    {...common(props)}
    value={asText(props.value) || null}
    onChange={props.onChange}
  >
    {getOptions(props.field).map(({ value, label }) => (
      <Radio key={value} value={value}>
        {label}
      </Radio>
    ))}
  </RadioGroup>
);

export const Checkboxes = (props: FormFieldProps) => {
  const { t } = useTranslation();
  const options = getOptions(props.field);
  const selected = asList(props.value);
  if (options.length > MAX_CHECKBOXES) {
    const items = options.map(({ value, label }) => ({
      id: value,
      name: label,
    }));
    return (
      <MultiSelect
        {...common(props)}
        placeholder={t('formBlock.select')}
        items={items}
        value={selected.map(
          (id) => items.find((item) => item.id === id) ?? { id, name: id },
        )}
        onChange={(value) => props.onChange(value.map(({ id }) => id))}
      />
    );
  }
  return (
    <CheckboxGroup
      {...common(props)}
      value={selected}
      onChange={props.onChange}
    >
      {options.map(({ value, label }) => (
        <Checkbox key={value} value={value}>
          {label}
        </Checkbox>
      ))}
    </CheckboxGroup>
  );
};

export const YesNo = (props: FormFieldProps) => {
  const { label, ...rest } = common(props);
  return (
    <Checkbox
      {...rest}
      isSelected={props.value === true}
      onChange={props.onChange}
    >
      <span className="block-schemaForm__checkbox-label">
        {label}
        {props.isRequired && (
          <span aria-hidden className="block-schemaForm__required" />
        )}
      </span>
    </Checkbox>
  );
};

export const DateInput = (props: FormFieldProps) => (
  <DatePicker
    {...common(props)}
    resettable={!props.isDisabled}
    value={
      props.value
        ? attempt(() => parseDate(asText(props.value)) as CalendarDate)
        : null
    }
    onChange={(value) =>
      props.onChange(
        value ? serializeDateValue(value as DateValue, true) : undefined,
      )
    }
  />
);

const DateTimeControl = (props: FormFieldProps) => (
  <DateTimePicker
    {...common(props)}
    resettable={!props.isDisabled}
    value={
      props.value
        ? attempt(
            () =>
              parseDateValue(asText(props.value), false) as CalendarDateTime,
          )
        : null
    }
    onChange={(value) =>
      props.onChange(
        value ? serializeDateValue(value as DateValue, false) : undefined,
      )
    }
  />
);

const TimeControl = (props: FormFieldProps) => (
  <TimeField
    {...common(props)}
    className="block-schemaForm__time"
    value={
      props.value ? attempt(() => parseTime(asText(props.value)) as Time) : null
    }
    onChange={(value) =>
      props.onChange(value ? value.toString().slice(0, 5) : undefined)
    }
  />
);

/**
 * A field with a time, once React runs in the browser.
 *
 * Node.js and the browsers write a time with different spaces ("9:30 AM"), and
 * React then throws away what the server rendered. Until then, an empty field
 * takes its place.
 */
const afterHydration = (Control: ComponentType<FormFieldProps>) =>
  function TimeAfterHydration(props: FormFieldProps) {
    const isHydrated = useIsHydrated();
    return isHydrated ? (
      <Control {...props} />
    ) : (
      <TextField {...common(props)} name={undefined} isDisabled value="" />
    );
  };

export const DateTimeInput = afterHydration(DateTimeControl);
export const TimeInput = afterHydration(TimeControl);

export const FileUpload = (props: FormFieldProps) => (
  <FileWidget
    name={props.id}
    label={props.field.title}
    description={props.field.description}
    required={props.isRequired}
    disabled={props.isDisabled}
    invalid={!!props.errorMessage}
    errorMessage={props.errorMessage}
    value={(props.value as FileValue | undefined) ?? null}
    onChange={(value) => props.onChange(value ?? undefined)}
  />
);

/** A text that the editor wrote, between the fields. */
export const StaticText = ({ field }: FormFieldProps) => (
  <div
    className="block-schemaForm__static-text"
    dangerouslySetInnerHTML={{ __html: staticHTML(field.default) }}
  />
);

/** A hidden field shows nothing: its value goes with the others. */
export const Hidden = (_props: FormFieldProps) => null;
