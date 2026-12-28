/** True for plain objects only — arrays and `null` are not objects for merge/flatten purposes. */
export const isObject = (item: any) => !!item && typeof item === 'object' && !Array.isArray(item)

const flattenInto = (value: any, exclude: any[], key: string, result: Record<string, any>) => {
  if (exclude.some(type => value instanceof type)) {
    result[key] = value
  } else if (Array.isArray(value)) {
    value.forEach((item, index) => flattenInto(item, exclude, `${key}[${index}]`, result))
  } else if (isObject(value)) {
    for (const name in value) flattenInto(value[name], exclude, `${key}.${name}`, result)
  } else {
    result[key] = value
  }
}

/**
 * Flatten a nested object to a single level of dotted keys — `{ a: { b: 1 } }` → `{ 'a.b': 1 }`, arrays
 * indexed as `list[0].id` and nested ones as `grid[0][1]`. What `toFormData` is built on, since `FormData` has no notion of nesting.
 *
 * @param obj the object to flatten; not mutated
 * @param exclude constructors whose instances are kept whole rather than descended into — pass
 *   `[File, Blob, Date]` so an upload survives as itself instead of being spread into its properties
 * @returns a new flat object
 *
 * @example
 * ```ts
 * flatten({ user: { name: 'x' }, tags: ['a'] })       // { 'user.name': 'x', 'tags[0]': 'a' }
 * flatten({ upload: file }, [File])                   // { upload: file }
 * ```
 */
export const flatten = (obj: Record<string, any>, exclude: any[] = []) => {
  const result: Record<string, any> = {}
  for (const name in obj) flattenInto(obj[name], exclude, name, result)
  return result
}
