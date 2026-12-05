// src/pages/CartPage.jsx
// Halaman keranjang: isi dari cart-service, nama dan harga dari product-service.

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getCartDetail } from '../api/aggregate'
import { clearCart, removeCartItem, updateCartItem } from '../api/cartApi'
import AsyncView from '../components/AsyncView'
import ProductArt from '../components/ProductArt'
import { useAsync } from '../hooks/useAsync'
import { describeError, formatRupiah } from '../utils/format'

export default function CartPage({ userId }) {
  const { loading, data, error, reload } = useAsync(() => getCartDetail(userId), [userId])
  const [actionError, setActionError] = useState(null)

  // State untuk fitur checkout minimalis
  const [paymentMethod, setPaymentMethod] = useState('Transfer Bank')
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [checkoutSuccess, setCheckoutSuccess] = useState(null)

  // Menjalankan aksi ke cart-service, lalu memuat ulang keranjang kalau berhasil.
  async function run(action) {
    setActionError(null)
    setCheckoutSuccess(null)
    try {
      await action()
      reload()
    } catch (err) {
      setActionError(err)
    }
  }

  // Fungsi memproses checkout minimalis
  async function handleCheckout() {
    if (!data || data.items.length === 0) return

    setActionError(null)
    setIsCheckingOut(true)

    // Simpan ringkasan pesanan sebelum keranjang dikosongkan
    const orderSummary = {
      orderId: `ORD-${Date.now().toString().slice(-6)}`,
      totalItems: data.items.reduce((sum, item) => sum + item.quantity, 0),
      totalPrice: data.totalPrice,
      paymentMethod,
    }

    try {
      await clearCart(userId)
      setCheckoutSuccess(orderSummary)
      reload()
    } catch (err) {
      setActionError(err)
    } finally {
      setIsCheckingOut(false)
    }
  }

  return (
    <section>
      <h1>Keranjang user {userId}</h1>

      {actionError && (
        <p className="alert alert-error" role="alert" style={{ marginTop: '1rem' }}>
          {describeError(actionError)}
        </p>
      )}

      {/* Notifikasi Sukses Checkout */}
      {checkoutSuccess && (
        <div
          style={{
            marginTop: '1rem',
            padding: '16px',
            borderRadius: '8px',
            backgroundColor: '#e6f4ea',
            border: '1px solid #b7dfbf',
            color: '#135e29',
          }}
          role="status"
        >
          <strong>Checkout Berhasil! (No. Pesanan: #{checkoutSuccess.orderId})</strong>
          <p style={{ margin: '6px 0 0', fontSize: '14px' }}>
            Pembayaran sebesar <strong>{formatRupiah(checkoutSuccess.totalPrice)}</strong> ({checkoutSuccess.totalItems} barang) via{' '}
            <strong>{checkoutSuccess.paymentMethod}</strong> telah dikonfirmasi.
          </p>
        </div>
      )}

      <AsyncView loading={loading} error={error} onRetry={reload}>
        {data && data.items.length === 0 && (
          <div className="empty">
            <p className="muted">Keranjang kosong.</p>
            <Link to="/" className="btn">
              Lihat produk
            </Link>
          </div>
        )}

        {data && data.items.length > 0 && (
          <div className="cart-layout">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Produk</th>
                    <th>Harga</th>
                    <th>Jumlah</th>
                    <th>Subtotal</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="item">
                          <div className="thumb">
                            <ProductArt product={item.product} />
                          </div>
                          <span>
                            {item.product ? item.product.name : <em>Produk tidak tersedia</em>}
                          </span>
                        </div>
                      </td>
                      <td>{item.product ? formatRupiah(item.product.price) : '-'}</td>
                      <td>
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label="Kurangi"
                          disabled={item.quantity <= 1}
                          onClick={() => run(() => updateCartItem(item.id, item.quantity - 1))}
                        >
                          -
                        </button>
                        <span className="qty">{item.quantity}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label="Tambah"
                          onClick={() => run(() => updateCartItem(item.id, item.quantity + 1))}
                        >
                          +
                        </button>
                      </td>
                      <td>
                        {item.product
                          ? formatRupiah(Number(item.product.price) * item.quantity)
                          : '-'}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-danger btn-small"
                          onClick={() => run(() => removeCartItem(item.id))}
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <aside className="summary">
              <p className="total">
                <span>Total</span>
                <strong>{formatRupiah(data.totalPrice)}</strong>
              </p>

              {/* Pilihan Metode Pembayaran Minimalis */}
              <div style={{ margin: '14px 0', textAlign: 'left' }}>
                <label
                  htmlFor="payment-method"
                  style={{ display: 'block', fontSize: '13px', marginBottom: '6px', color: '#555' }}
                >
                  Metode Pembayaran
                </label>
                <select
                  id="payment-method"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: '6px',
                    border: '1px solid #ccc',
                    fontSize: '14px',
                    backgroundColor: '#fff',
                  }}
                >
                  <option value="Transfer Bank">Transfer Bank</option>
                  <option value="E-Wallet (QRIS / GoPay / OVO)">E-Wallet (QRIS / GoPay / OVO)</option>
                  <option value="COD (Bayar di Tempat)">COD (Bayar di Tempat)</option>
                </select>
              </div>

              {/* Tombol Utama Checkout */}
              <button
                type="button"
                className="btn"
                disabled={isCheckingOut}
                onClick={handleCheckout}
                style={{ width: '100%', marginBottom: '8px' }}
              >
                {isCheckingOut ? 'Memproses...' : 'Checkout Sekarang'}
              </button>

              <button
                type="button"
                className="btn-danger"
                onClick={() => run(() => clearCart(userId))}
                style={{ width: '100%' }}
              >
                Kosongkan keranjang
              </button>
            </aside>
          </div>
        )}
      </AsyncView>
    </section>
  )
}
