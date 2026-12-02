import React, { useId } from 'react';
import { m as motion } from 'framer-motion';
import { Input, Select } from '../ui';
import { fade } from '../../lib/motion';

const FormInput = ({
                       label,
                       type = 'text',
                       name,
                       value,
                       onChange,
                       error,
                       placeholder,
                       required = false,
                       options,
                       ...props
                   }) => {
    const id = useId();
    const fieldProps = {
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? id + '-error' : undefined,
    };
    const renderInput = () => {
        if (type === 'select') {
            return (
                <Select {...fieldProps}
                    name={name}
                    value={value}
                    onChange={onChange}
                    className={error ? "!border-cranberry" : undefined}
                    required={required}
                >
                    <option value="">Select {label}</option>
                    {options?.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </Select>
            );
        }

        if (type === 'textarea') {
            return (
                <textarea {...fieldProps}
                    name={name}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    rows={4}
                    className={error ? "control !border-cranberry" : "control"}
                    required={required}
                    {...props}
                />
            );
        }

        if (type === 'radio-group') {
            return (
                <div role="group" aria-labelledby={id} aria-describedby={fieldProps['aria-describedby']} className="flex flex-wrap gap-4">
                    {options?.map((option) => (
                        <label key={option.value} className="flex items-center space-x-2">
                            <input
                                type="radio"
                                name={name}
                                value={option.value}
                                checked={value === option.value}
                                onChange={onChange}
                                className="text-cranberry focus:ring-red-500"
                                required={required}
                            />
                            <span>{option.label}</span>
                        </label>
                    ))}
                </div>
            );
        }

        return (
            <Input {...fieldProps}
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className={error ? "!border-cranberry" : undefined}
                required={required}
                {...props}
            />
        );
    };

    return (
        <div className="mb-4">
            {type === 'radio-group' ? (
                <div id={id} className="mb-2 text-sm font-medium">{label} {required && '*'}</div>
            ) : (
                <label htmlFor={id} className="mb-2 block text-sm font-medium">{label} {required && '*'}</label>
            )}
            {renderInput()}
            {error && <motion.p id={id + "-error"} role="alert" variants={fade} initial="hidden" animate="visible" className="mt-1 text-sm text-cranberry">{error}</motion.p>}
        </div>
    );
};

export default FormInput;