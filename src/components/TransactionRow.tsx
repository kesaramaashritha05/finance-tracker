import { Trash2 } from 'lucide-react'
import type { Transaction } from '../finance/types'
import { fmtCurrency } from '../finance/utils'

export function TransactionRow({
  tx,
  onDelete,
}: {
  tx: Transaction
  onDelete: (id: string) => void
}) {
  return (
    <tr>
      <td className="td">{tx.date}</td>
      <td className="td">
        <div style={{ fontWeight: 700 }}>{tx.description}</div>
        {tx.notes ? <div className="subtle">{tx.notes}</div> : null}
      </td>
      <td className="td">{tx.category}</td>
      <td className="td">{tx.account}</td>
      <td className="td">{tx.type}</td>
      <td className="td" style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
        <span className={tx.type === 'income' ? 'pos' : 'neg'}>
          {tx.type === 'income' ? '+' : '-'}
          {fmtCurrency(tx.amount)}
        </span>
      </td>
      <td className="td" style={{ textAlign: 'right' }}>
        <button className="btn btnDanger" type="button" onClick={() => onDelete(tx.id)}>
          <Trash2 size={16} />
        </button>
      </td>
    </tr>
  )
}

