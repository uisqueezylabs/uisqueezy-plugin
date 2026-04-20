/// <reference types="@figma/plugin-typings" />

export function getOrCreateCollection(name: string): VariableCollection {
  const existing = figma.variables
    .getLocalVariableCollections()
    .find(function (c: VariableCollection) { return c.name === name })
  if (existing) return existing
  return figma.variables.createVariableCollection(name)
}

export function getOrCreateColorVariable(name: string, collection: VariableCollection): Variable {
  const existing = figma.variables
    .getLocalVariables('COLOR')
    .find(function (v: Variable) {
      return v.name === name && v.variableCollectionId === collection.id
    })
  if (existing) return existing
  return figma.variables.createVariable(name, collection, 'COLOR')
}

export function getOrCreateStringVariable(name: string, collection: VariableCollection): Variable {
  const existing = figma.variables
    .getLocalVariables('STRING')
    .find(function (v: Variable) {
      return v.name === name && v.variableCollectionId === collection.id
    })
  if (existing) return existing
  return figma.variables.createVariable(name, collection, 'STRING')
}

export function getOrCreateFloatVariable(name: string, collection: VariableCollection): Variable {
  const existing = figma.variables
    .getLocalVariables('FLOAT')
    .find(function (v: Variable) {
      return v.name === name && v.variableCollectionId === collection.id
    })
  if (existing) return existing
  return figma.variables.createVariable(name, collection, 'FLOAT')
}