/// <reference types="@figma/plugin-typings" />

export async function getOrCreateCollection(name: string): Promise<VariableCollection> {
  const collections = await figma.variables.getLocalVariableCollectionsAsync()
  const existing = collections.find((c: VariableCollection) => c.name === name)
  if (existing) return existing
  return figma.variables.createVariableCollection(name)
}

export async function getOrCreateColorVariable(name: string, collection: VariableCollection): Promise<Variable> {
  const variables = await figma.variables.getLocalVariablesAsync('COLOR')
  const existing = variables.find((v: Variable) => v.name === name && v.variableCollectionId === collection.id)
  if (existing) return existing
  return figma.variables.createVariable(name, collection, 'COLOR')
}

export async function getOrCreateStringVariable(name: string, collection: VariableCollection): Promise<Variable> {
  const variables = await figma.variables.getLocalVariablesAsync('STRING')
  const existing = variables.find((v: Variable) => v.name === name && v.variableCollectionId === collection.id)
  if (existing) return existing
  return figma.variables.createVariable(name, collection, 'STRING')
}

export async function getOrCreateFloatVariable(name: string, collection: VariableCollection): Promise<Variable> {
  const variables = await figma.variables.getLocalVariablesAsync('FLOAT')
  const existing = variables.find((v: Variable) => v.name === name && v.variableCollectionId === collection.id)
  if (existing) return existing
  return figma.variables.createVariable(name, collection, 'FLOAT')
}