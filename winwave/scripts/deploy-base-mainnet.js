const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 WinWave kontratını Base Mainnet'e deploy ediyorum...");
  
  // Network bilgilerini kontrol et
  const network = await ethers.provider.getNetwork();
  console.log(`🌐 Network: ${network.name} (Chain ID: ${network.chainId})`);
  
  // Base Mainnet chain ID kontrolü
  if (network.chainId !== 8453n) {
    console.error("❌ Yanlış network! Base Mainnet (Chain ID: 8453) gerekli.");
    console.log("💡 Komut: npx hardhat run scripts/deploy-base-mainnet.js --network baseMainnet");
    process.exit(1);
  }

  // Deployer hesap bilgilerini kontrol et
  const [deployer] = await ethers.provider.getSigners();
  const balance = await ethers.provider.getBalance(deployer.address);
  
  console.log(`👤 Deployer: ${deployer.address}`);
  console.log(`💰 Bakiye: ${ethers.formatEther(balance)} ETH`);
  
  if (balance < ethers.parseEther("0.001")) {
    console.error("❌ Yetersiz bakiye! En az 0.001 ETH gerekli.");
    process.exit(1);
  }

  console.log("\n📝 Kontrat deploy ediliyor...");
  console.log("💡 Gas optimizasyonu aktif - düşük maliyet");
  
  const WinWave = await ethers.getContractFactory("WinWave");
  
  // Gas optimizasyonu ile deploy
  const winWave = await WinWave.deploy({
    gasLimit: 2000000, // 2M gas limit
    gasPrice: ethers.parseUnits("0.000000001", "ether") // 1 gwei
  });

  console.log("⏳ Transaction bekleniyor...");
  await winWave.waitForDeployment();

  const address = await winWave.getAddress();
  const deployTx = winWave.deploymentTransaction();

  console.log(`\n✅ WinWave kontratı başarıyla deploy edildi!`);
  console.log(`📍 Kontrat adresi: ${address}`);
  console.log(`🔗 Transaction Hash: ${deployTx?.hash}`);
  console.log(`🎮 Oyun ana hesabı: 0xda4eb33770198f0beD46A222BCFc8345b28CC2a0`);
  console.log(`💰 Minimum bahis: 0.001 ETH`);
  console.log(`💸 Platform komisyonu: %5`);
  console.log(`⛽ Gas kullanımı: ${deployTx?.gasLimit?.toString()} gas`);

  // Kontrat bilgilerini doğrula
  console.log("\n🔍 Kontrat bilgileri doğrulanıyor...");
  const gameAccount = await winWave.GAME_ACCOUNT();
  const minBet = await winWave.MIN_BET();
  const platformFee = await winWave.PLATFORM_FEE();
  const totalPolls = await winWave.getTotalPolls();

  console.log(`📊 Kontrat Bilgileri:`);
  console.log(`🎯 Oyun Hesabı: ${gameAccount}`);
  console.log(`💵 Min Bahis: ${ethers.formatEther(minBet)} ETH`);
  console.log(`📈 Platform Fee: ${Number(platformFee) / 100}%`);
  console.log(`📝 Toplam Anket: ${totalPolls}`);

  console.log(`\n🔗 Base Mainnet Explorer: https://basescan.org/address/${address}`);
  console.log(`🎉 Base Mainnet deployment tamamlandı!`);
  
  console.log(`\n📋 Sonraki Adımlar:`);
  console.log(`1. Frontend'e kontrat adresini ekle: ${address}`);
  console.log(`2. Küçük miktarlarla test et (0.001 ETH)`);
  console.log(`3. Anket oluştur ve test et`);
  console.log(`4. Bahis yap ve kazançları test et`);
  console.log(`5. Production'da kullan`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment hatası:", error);
    console.error("💡 Hata detayı:", error.message);
    process.exit(1);
  }); 