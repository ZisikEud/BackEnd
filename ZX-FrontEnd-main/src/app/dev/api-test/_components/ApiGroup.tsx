'use client';

import { useState } from 'react';

interface ApiGroupProps {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  endpoint: string;
  description: string;
  children: React.ReactNode;
  onSubmit: () => Promise<unknown>;
}

const methodColors = {
  GET: 'bg-blue-500',
  POST: 'bg-green-500',
  PATCH: 'bg-orange-500',
  DELETE: 'bg-red-500',
};

export function ApiGroup({
  method,
  endpoint,
  description,
  children,
  onSubmit,
}: ApiGroupProps) {
  const [result, setResult] = useState<string>('');
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    setIsLoading(true);
    setIsError(false);
    setResult('Loading...');

    try {
      const data = await onSubmit();
      setResult(JSON.stringify(data, null, 2));
    } catch (err) {
      setIsError(true);
      setResult(err instanceof Error ? err.message : 'Error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mb-4 rounded bg-gray-50 p-4">
      <div className="mb-2 flex items-center gap-2 font-bold">
        <span
          className={`rounded px-2 py-1 text-xs text-white ${methodColors[method]}`}
        >
          {method}
        </span>
        <span className="font-mono text-gray-600">{endpoint}</span>
        <span className="text-gray-800">- {description}</span>
      </div>

      <div className="mb-2 flex flex-wrap items-center gap-2">
        {children}
        <button
          onClick={handleSubmit}
          disabled={isLoading}
          className="rounded bg-green-500 px-4 py-2 text-sm text-white hover:bg-green-600 disabled:opacity-50"
        >
          {isLoading ? '...' : '실행'}
        </button>
      </div>

      {result && (
        <pre
          className={`mt-2 max-h-72 overflow-auto rounded p-3 font-mono text-sm ${
            isError ? 'bg-gray-800 text-red-400' : 'bg-gray-800 text-green-300'
          }`}
        >
          {result}
        </pre>
      )}
    </div>
  );
}

export function Input({
  value,
  onChange,
  placeholder,
  type = 'text',
  className = '',
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  type?: string;
  className?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`rounded border border-gray-300 px-3 py-2 text-sm ${className}`}
    />
  );
}

export function Select({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded border border-gray-300 px-3 py-2 text-sm"
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

export function TextArea({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded border border-gray-300 p-3 font-mono text-sm"
      rows={4}
    />
  );
}

export function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-5 rounded-lg bg-white p-5 shadow">
      <h2 className="mb-4 text-xl font-bold text-green-600">{title}</h2>
      {children}
    </div>
  );
}
