import { useState, useEffect } from 'react'

const STORAGE_KEY = 'inventory-konveksi-data'

// Sample initial data
const initialData = {
  items: [
    { id: 1, brand: 'Uniqlo', model: 'Kaos Polos Basic', stock: 120, price: 85000 },
    { id: 2, brand: 'Uniqlo', model: 'Kemeja Lengan Panjang', stock: 45, price: 175000 },
    { id: 3, brand: 'H&M', model: 'Celana Chino', stock: 60, price: 220000 },
    { id: 4, brand: 'H&M', model: 'Jaket Bomber', stock: 28, price: 350000 },
    { id: 5, brand: 'Zara', model: 'Dress Midi', stock: 35, price: 289000 },
    { id: 6, brand: 'Local Brand', model: 'Kaos Oversize', stock: 200, price: 65000 },
  ]
}

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return JSON.parse(saved)
  } catch (e) {}
  return initialData
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

function App() {
  const [data, setData] = useState(loadData)
  const [activeTab, setActiveTab] = useState('stok')
  const [search, setSearch] = useState('')
  const [filterBrand, setFilterBrand] = useState('all')

  // Form states for Input Stok
  const [inputBrand, setInputBrand] = useState('')
  const [inputModel, setInputModel] = useState('')
  const [inputQty, setInputQty] = useState('')
  const [inputMode, setInputMode] = useState('add') // add | set

  // Form states for Harga
  const [priceBrand, setPriceBrand] = useState('')
  const [priceModel, setPriceModel] = useState('')
  const [priceValue, setPriceValue] = useState('')

  // Toast
  const [toast, setToast] = useState(null)

  useEffect(() => {
    saveData(data)
  }, [data])

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2500)
  }

  const brands = [...new Set(data.items.map(i => i.brand))].sort()

  const filteredItems = data.items.filter(item => {
    const matchSearch = 
      item.model.toLowerCase().includes(search.toLowerCase()) ||
      item.brand.toLowerCase().includes(search.toLowerCase())
    const matchBrand = filterBrand === 'all' || item.brand === filterBrand
    return matchSearch && matchBrand
  })

  // Stats
  const totalStock = data.items.reduce((s, i) => s + i.stock, 0)
  const totalValue = data.items.reduce((s, i) => s + (i.stock * i.price), 0)
  const lowStock = data.items.filter(i => i.stock < 30).length

  // Handlers
  const handleInputStock = (e) => {
    e.preventDefault()
    if (!inputBrand.trim() || !inputModel.trim() || !inputQty) {
      showToast('Lengkapi semua field', 'error')
      return
    }
    const qty = parseInt(inputQty, 10)
    if (isNaN(qty) || qty < 0) {
      showToast('Qty harus angka positif', 'error')
      return
    }

    setData(prev => {
      const existing = prev.items.find(
        i => i.brand.toLowerCase() === inputBrand.trim().toLowerCase() &&
             i.model.toLowerCase() === inputModel.trim().toLowerCase()
      )
      if (existing) {
        return {
          ...prev,
          items: prev.items.map(i => 
            i.id === existing.id 
              ? { ...i, stock: inputMode === 'add' ? i.stock + qty : qty }
              : i
          )
        }
      } else {
        // New item, default price 0
        return {
          ...prev,
          items: [...prev.items, {
            id: Date.now(),
            brand: inputBrand.trim(),
            model: inputModel.trim(),
            stock: qty,
            price: 0
          }]
        }
      }
    })

    showToast(inputMode === 'add' ? 'Stok berhasil ditambahkan' : 'Stok berhasil di-set')
    setInputBrand('')
    setInputModel('')
    setInputQty('')
  }

  const handleUpdatePrice = (e) => {
    e.preventDefault()
    if (!priceBrand.trim() || !priceModel.trim() || !priceValue) {
      showToast('Lengkapi semua field', 'error')
      return
    }
    const price = parseInt(priceValue, 10)
    if (isNaN(price) || price < 0) {
      showToast('Harga harus angka positif', 'error')
      return
    }

    setData(prev => {
      const existing = prev.items.find(
        i => i.brand.toLowerCase() === priceBrand.trim().toLowerCase() &&
             i.model.toLowerCase() === priceModel.trim().toLowerCase()
      )
      if (existing) {
        return {
          ...prev,
          items: prev.items.map(i => 
            i.id === existing.id ? { ...i, price } : i
          )
        }
      } else {
        return {
          ...prev,
          items: [...prev.items, {
            id: Date.now(),
            brand: priceBrand.trim(),
            model: priceModel.trim(),
            stock: 0,
            price
          }]
        }
      }
    })

    showToast('Harga berhasil diupdate')
    setPriceBrand('')
    setPriceModel('')
    setPriceValue('')
  }

  const deleteItem = (id) => {
    if (confirm('Hapus item ini?')) {
      setData(prev => ({
        ...prev,
        items: prev.items.filter(i => i.id !== id)
      }))
      showToast('Item dihapus')
    }
  }

  const formatRupiah = (num) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(num)
  }

  const tabs = [
    { id: 'stok', label: 'Stok per Model', icon: '📦' },
    { id: 'input', label: 'Input Stok', icon: '➕' },
    { id: 'harga', label: 'Harga', icon: '💰' },
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-lg shadow-md">
                K
              </div>
              <div>
                <h1 className="text-xl font-semibold text-slate-900 tracking-tight">Inventory Konveksi</h1>
                <p className="text-xs text-slate-500">Manajemen stok & harga</p>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-4 text-sm">
              <div className="text-right">
                <p className="text-slate-500 text-xs">Total Stok</p>
                <p className="font-semibold text-slate-900">{totalStock.toLocaleString('id-ID')}</p>
              </div>
              <div className="w-px h-8 bg-slate-200"></div>
              <div className="text-right">
                <p className="text-slate-500 text-xs">Nilai Inventori</p>
                <p className="font-semibold text-slate-900">{formatRupiah(totalValue)}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-6">
        <div className="flex gap-1 p-1 bg-slate-100 rounded-xl w-fit">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {/* STOK TAB */}
        {activeTab === 'stok' && (
          <div className="space-y-5">
            {/* Stats cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <p className="text-sm text-slate-500 mb-1">Total Model</p>
                <p className="text-2xl font-semibold text-slate-900">{data.items.length}</p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <p className="text-sm text-slate-500 mb-1">Total Stok</p>
                <p className="text-2xl font-semibold text-slate-900">{totalStock.toLocaleString('id-ID')}</p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <p className="text-sm text-slate-500 mb-1">Stok Menipis (&lt;30)</p>
                <p className={`text-2xl font-semibold ${lowStock > 0 ? 'text-amber-600' : 'text-slate-900'}`}>
                  {lowStock}
                </p>
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Cari brand atau model..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                />
                <svg className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <select
                value={filterBrand}
                onChange={e => setFilterBrand(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition min-w-[160px]"
              >
                <option value="all">Semua Brand</option>
                {brands.map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/80">
                      <th className="text-left font-medium text-slate-500 px-5 py-3.5">Brand</th>
                      <th className="text-left font-medium text-slate-500 px-5 py-3.5">Model</th>
                      <th className="text-right font-medium text-slate-500 px-5 py-3.5">Stok</th>
                      <th className="text-right font-medium text-slate-500 px-5 py-3.5">Harga</th>
                      <th className="text-right font-medium text-slate-500 px-5 py-3.5">Nilai</th>
                      <th className="text-right font-medium text-slate-500 px-5 py-3.5">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-12 text-slate-400">
                          Tidak ada data
                        </td>
                      </tr>
                    ) : (
                      filteredItems.map(item => (
                        <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition">
                          <td className="px-5 py-3.5">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
                              {item.brand}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 font-medium text-slate-800">{item.model}</td>
                          <td className="px-5 py-3.5 text-right">
                            <span className={`font-semibold ${item.stock < 30 ? 'text-amber-600' : 'text-slate-900'}`}>
                              {item.stock.toLocaleString('id-ID')}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right text-slate-600">
                            {item.price > 0 ? formatRupiah(item.price) : <span className="text-slate-400">—</span>}
                          </td>
                          <td className="px-5 py-3.5 text-right text-slate-600">
                            {item.price > 0 ? formatRupiah(item.stock * item.price) : <span className="text-slate-400">—</span>}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <button
                              onClick={() => deleteItem(item.id)}
                              className="text-slate-400 hover:text-red-500 transition p-1"
                              title="Hapus"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* INPUT STOK TAB */}
        {activeTab === 'input' && (
          <div className="max-w-lg mx-auto">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
              <h2 className="text-lg font-semibold text-slate-900 mb-1">Input / Update Stok</h2>
              <p className="text-sm text-slate-500 mb-6">Tambah stok baru atau update stok existing berdasarkan brand & model</p>

              <form onSubmit={handleInputStock} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Brand</label>
                  <input
                    type="text"
                    list="brand-list"
                    value={inputBrand}
                    onChange={e => setInputBrand(e.target.value)}
                    placeholder="Contoh: Uniqlo"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                  />
                  <datalist id="brand-list">
                    {brands.map(b => <option key={b} value={b} />)}
                  </datalist>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Model</label>
                  <input
                    type="text"
                    value={inputModel}
                    onChange={e => setInputModel(e.target.value)}
                    placeholder="Contoh: Kaos Polos Basic"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Jumlah</label>
                  <input
                    type="number"
                    min="0"
                    value={inputQty}
                    onChange={e => setInputQty(e.target.value)}
                    placeholder="0"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Mode</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setInputMode('add')}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition ${
                        inputMode === 'add'
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      Tambah (+)
                    </button>
                    <button
                      type="button"
                      onClick={() => setInputMode('set')}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition ${
                        inputMode === 'set'
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      Set Jumlah
                    </button>
                  </div>
                  <p className="text-xs text-slate-400 mt-2">
                    {inputMode === 'add' 
                      ? 'Qty akan ditambahkan ke stok yang sudah ada' 
                      : 'Qty akan mengganti stok yang sudah ada'}
                  </p>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm shadow-sm transition active:scale-[0.98]"
                >
                  Simpan Stok
                </button>
              </form>
            </div>
          </div>
        )}

        {/* HARGA TAB */}
        {activeTab === 'harga' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Form */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
              <h2 className="text-lg font-semibold text-slate-900 mb-1">Update Harga</h2>
              <p className="text-sm text-slate-500 mb-6">Set atau update harga berdasarkan brand & model</p>

              <form onSubmit={handleUpdatePrice} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Brand</label>
                  <input
                    type="text"
                    list="brand-list-price"
                    value={priceBrand}
                    onChange={e => setPriceBrand(e.target.value)}
                    placeholder="Contoh: Uniqlo"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                  />
                  <datalist id="brand-list-price">
                    {brands.map(b => <option key={b} value={b} />)}
                  </datalist>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Model</label>
                  <input
                    type="text"
                    value={priceModel}
                    onChange={e => setPriceModel(e.target.value)}
                    placeholder="Contoh: Kaos Polos Basic"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Harga (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    value={priceValue}
                    onChange={e => setPriceValue(e.target.value)}
                    placeholder="85000"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm shadow-sm transition active:scale-[0.98]"
                >
                  Update Harga
                </button>
              </form>
            </div>

            {/* Price list */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="font-semibold text-slate-900">Daftar Harga</h3>
              </div>
              <div className="divide-y divide-slate-50 max-h-[420px] overflow-y-auto">
                {data.items
                  .slice()
                  .sort((a, b) => a.brand.localeCompare(b.brand) || a.model.localeCompare(b.model))
                  .map(item => (
                    <div key={item.id} className="px-5 py-3.5 flex items-center justify-between hover:bg-slate-50/50 transition">
                      <div>
                        <p className="text-sm font-medium text-slate-800">{item.model}</p>
                        <p className="text-xs text-slate-500">{item.brand}</p>
                      </div>
                      <p className="text-sm font-semibold text-slate-900">
                        {item.price > 0 ? formatRupiah(item.price) : <span className="text-slate-400 font-normal">Belum diset</span>}
                      </p>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 px-5 py-3 rounded-xl shadow-lg text-sm font-medium text-white z-50 ${
          toast.type === 'error' ? 'bg-red-500' : 'bg-emerald-500'
        }`}>
          {toast.msg}
        </div>
      )}
    </div>
  )
}

export default App
