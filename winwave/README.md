# 🎮 WinWave - Base Ekosistemi Tahmin Oyunu

Base ekosistemi üzerinde çalışan, kullanıcıların popüler etkinlikler üzerine tahminlerde bulunabileceği anket tarzı bir oyun.

## 🚀 Özellikler

### ✅ Tamamlanan
- **Akıllı Kontrat**: WinWave.sol - Tahmin oyunu için Solidity kontratı
- **Anket Sistemi**: Anket oluşturma ve listeleme
- **Bahis Sistemi**: Minimum 0.001 ETH ile bahis yapma
- **Şeffaf İşlemler**: Tüm kontrat işlemleri blockchain'de görünür
- **Base Entegrasyonu**: Base Mainnet ve Sepolia testnet desteği

### 🔄 Coming Soon
- **LeaderBoard**: Kullanıcı sıralaması ve puan sistemi
- **İstatistikler**: Detaylı oyun analitikleri
- **Farcaster Entegrasyonu**: Sosyal paylaşım ve viralite
- **NFT Rozetleri**: Başarı rozetleri ve koleksiyonlar

## 🏗️ Teknik Detaylar

### Kontrat Bilgileri
- **Kontrat**: WinWave.sol
- **Oyun Hesabı**: `0xda4eb33770198f0beD46A222BCFc8345b28CC2a0`
- **Minimum Bahis**: 0.001 ETH
- **Platform Komisyonu**: %5
- **Zincir**: Base Mainnet (Chain ID: 8453)

### Geliştirme Ortamı
- **Framework**: Next.js 15 + React 18
- **Blockchain**: Hardhat + Ethers.js
- **UI**: Tailwind CSS + OnchainKit
- **Cüzdan**: Coinbase Wallet entegrasyonu

## 🚀 Kurulum

### Gereksinimler
- Node.js 18+
- npm veya yarn
- Base testnet ETH (Sepolia)

### Adımlar
1. **Bağımlılıkları kur**
   ```bash
   npm install
   ```

2. **Kontratları compile et**
   ```bash
   npx hardhat compile
   ```

3. **Test et**
   ```bash
   npx hardhat test
   ```

4. **Deploy et (Base Sepolia)**
   ```bash
   npx hardhat run scripts/deploy.ts --network baseSepolia
   ```

5. **Frontend'i başlat**
   ```bash
   npm run dev
   ```

## 📱 Kullanım

### Anket Oluşturma
1. Cüzdanını bağla
2. "Yeni Anket Oluştur" butonuna tıkla
3. Soru ve seçenekleri gir
4. Süreyi belirle (1-168 saat)
5. Anketi oluştur

### Bahis Yapma
1. Aktif anketlerden birini seç
2. Tahmin ettiğin seçeneği seç
3. Bahis miktarını gir (min 0.001 ETH)
4. Bahsi onayla

### Kazanç Talep Etme
1. Sonuçlanan anketlerde kazanan seçeneğe bahis yaptıysan
2. "Kazançları Talep Et" butonuna tıkla
3. Kazançlar otomatik olarak cüzdanına gönderilir

## 🔧 Geliştirici Bilgileri

### Kontrat Fonksiyonları
- `createPoll()`: Yeni anket oluştur
- `placeBet()`: Ankete bahis yap
- `resolvePoll()`: Anketi sonuçlandır (owner only)
- `claimWinnings()`: Kazançları talep et
- `calculateWinnings()`: Kazanç miktarını hesapla

### Frontend Bileşenleri
- `WinWaveApp`: Ana uygulama bileşeni
- `CreatePoll`: Anket oluşturma formu
- `PollList`: Aktif anketler listesi
- `Button`, `Card`, `Icon`: UI bileşenleri

### Test ve Deployment
- **Local Test**: `npx hardhat test`
- **Base Sepolia**: `npx hardhat run scripts/deploy.ts --network baseSepolia`
- **Base Mainnet**: `npx hardhat run scripts/deploy.ts --network baseMainnet`

## 🌐 Ağ Bilgileri

### Base Sepolia (Testnet)
- **RPC URL**: https://sepolia.base.org
- **Chain ID**: 84532
- **Explorer**: https://sepolia.basescan.org

### Base Mainnet
- **RPC URL**: https://mainnet.base.org
- **Chain ID**: 8453
- **Explorer**: https://basescan.org

## 📊 Kontrat Metrikleri

- **Gas Optimizasyonu**: Solidity 0.8.24 + optimizer
- **Güvenlik**: ReentrancyGuard + Ownable
- **Verimlilik**: Mapping tabanlı veri yapısı
- **Ölçeklenebilirlik**: 10 seçeneğe kadar anket desteği

## 🤝 Katkıda Bulunma

1. Fork yap
2. Feature branch oluştur (`git checkout -b feature/amazing-feature`)
3. Commit yap (`git commit -m 'Add amazing feature'`)
4. Push yap (`git push origin feature/amazing-feature`)
5. Pull Request aç

## 📄 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 🆘 Destek

- **GitHub Issues**: Bug report ve feature request
- **Discord**: Topluluk desteği
- **Base Forum**: Base ekosistemi soruları

---

**🎯 Hedef**: Base ekosisteminde en popüler tahmin oyunu olmak!

**💡 Fikir**: README.md'deki konsepte göre geliştirildi
**🔗 Base**: https://base.org
**🎮 Oyun**: Tahmin tabanlı anket sistemi
