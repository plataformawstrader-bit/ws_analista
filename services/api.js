import { supabase } from '../lib/supabase'

const API_URL = 'https://ws-trader-backend-xxxx-uc.a.run.app'

export async function getTrades() {
  const { data: { session } } = await supabase.auth.getSession()
  
  const response = await fetch(`${API_URL}/api/trades`, {
    headers: {
      'Authorization': `Bearer ${session.access_token}`
    }
  })
  
  return response.json()
}

export async function createTrade(tradeData) {
  const { data: { session } } = await supabase.auth.getSession()
  
  const response = await fetch(`${API_URL}/api/trades`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${session.access_token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(tradeData)
  })
  
  return response.json()
}

export async function analyzeStock(symbol) {
  const { data: { session } } = await supabase.auth.getSession()
  
  const response = await fetch(`${API_URL}/api/analysis/${symbol}`, {
    headers: {
      'Authorization': `Bearer ${session.access_token}`
    }
  })
  
  return response.json()
}