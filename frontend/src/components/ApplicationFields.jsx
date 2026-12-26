import FormField from './FormField';

const fields = [
  { name: 'monthlyIncome', label: 'Ingresos mensuales', min: '0', max: '1000000000', hint: 'COP · de 0 a 1.000.000.000' },
  { name: 'monthlyExpenses', label: 'Egresos mensuales', min: '0', max: '1000000000', hint: 'COP · de 0 a 1.000.000.000' },
  { name: 'dependents', label: 'Personas a cargo', min: '0', max: '50', step: '1', hint: 'Número entero · de 0 a 50' },
  { name: 'requestedAmount', label: 'Monto solicitado', min: '1', max: '10000000000', hint: 'COP · de 1 a 10.000.000.000' },
];

export default function ApplicationFields({ values, errors = {}, onChange }) {
  return (
    <div className="row g-3">
      {fields.map((field) => {
        const isDependents = field.name === 'dependents';
        const id = field.name;
        return <div className="col-12 col-md-6" key={field.name}>
          <FormField id={id} label={field.label} error={errors[field.name]} hint={field.hint} required>
            {({ errorId }) => <div className="input-group">
              {!isDependents && <span className="input-group-text">COP</span>}
              <input
                id={id}
                type="number"
                className={`form-control${errors[field.name] ? ' is-invalid' : ''}`}
                value={values[field.name]}
                onChange={(event) => onChange(field.name, event.target.value)}
                min={field.min}
                max={field.max}
                step={field.step || '0.01'}
                inputMode="decimal"
                aria-invalid={Boolean(errors[field.name])}
                aria-describedby={errorId}
                required
              />
            </div>}
          </FormField>
        </div>;
      })}
    </div>
  );
}
