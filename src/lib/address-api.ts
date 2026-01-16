export interface CEPData {
  cep: string
  logradouro: string
  complemento: string
  bairro: string
  localidade: string
  uf: string
  erro?: boolean
}

export interface IBGEState {
  id: number
  sigla: string
  nome: string
}

export interface IBGECity {
  id: number
  nome: string
  microrregiao: {
    id: number
    nome: string
    mesorregiao: {
      id: number
      nome: string
      UF: {
        id: number
        sigla: string
        nome: string
      }
    }
  }
}

export interface IBGEDistrict {
  id: number
  nome: string
}

export async function fetchCEP(cep: string): Promise<CEPData | null> {
  const cleanCEP = cep.replace(/\D/g, '')
  if (cleanCEP.length !== 8) {
    return null
  }

  try {
    const response = await fetch(`https://viacep.com.br/ws/${cleanCEP}/json/`)
    const data: CEPData = await response.json()
    
    if (data.erro) {
      return null
    }
    
    return data
  } catch (error) {
    console.error('Erro ao buscar CEP:', error)
    return null
  }
}

export async function fetchStates(): Promise<IBGEState[]> {
  try {
    const response = await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome')
    const data: IBGEState[] = await response.json()
    return data
  } catch (error) {
    console.error('Erro ao buscar estados:', error)
    return []
  }
}

export async function fetchCities(stateSigla: string): Promise<IBGECity[]> {
  try {
    const response = await fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${stateSigla}/municipios?orderBy=nome`)
    const data: IBGECity[] = await response.json()
    return data
  } catch (error) {
    console.error('Erro ao buscar cidades:', error)
    return []
  }
}

export async function fetchDistricts(cityId: number): Promise<IBGEDistrict[]> {
  try {
    const response = await fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/municipios/${cityId}/distritos?orderBy=nome`)
    const data: IBGEDistrict[] = await response.json()
    return data
  } catch (error) {
    console.error('Erro ao buscar bairros:', error)
    return []
  }
}

