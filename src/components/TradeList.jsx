import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function TradeList() {
  const [trades, setTrades] = useState([])

  useEffect(() => {
    // Buscar trades iniciais
    fetchTrades()
    
    // Inscrever para atualizações em tempo real
    const subscription = supabase
      .channel('trades_changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'trades'
        },
        (payload) => {
          console.log('Novo trade:', payload.new)
          setTrades(prev => [payload.new, ...prev])
        }
      )
      .subscribe()
    
    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const fetchTrades = async () => {
    const { data, error } = await supabase
      .from('trades')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (!error) setTrades(data)
  }

  return (
    <div>
      <h2>Meus Trades</h2>
      <ul>
        {trades.map(trade => (
          <li key={trade.id}>
            {trade.symbol} - R$ {trade.entry_price} - {trade.status}
          </li>
        ))}
      </ul>
    </div>
  )
}