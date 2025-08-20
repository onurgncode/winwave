const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 WinWave kontratını deploy ediyorum...");

  const WinWave = await ethers.getContractFactory("WinWave");
  const winWave = await WinWave.deploy();

  await winWave.waitForDeployment();

  const address = await winWave.getAddress();

  console.log(`✅ WinWave kontratı başarıyla deploy edildi!`);
  console.log(`📍 Kontrat adresi: ${address}`);
  console.log(`🎮 Oyun ana hesabı: 0xda4eb33770198f0beD46A222BCFc8345b28CC2a0`);
  console.log(`💰 Minimum bahis: 0.001 ETH`);
  console.log(`💸 Platform komisyonu: %5`);

  // Kontrat bilgilerini doğrula
  const gameAccount = await winWave.GAME_ACCOUNT();
  const minBet = await winWave.MIN_BET();
  const platformFee = await winWave.PLATFORM_FEE();
  const totalPolls = await winWave.getTotalPolls();

  console.log(`\n📊 Kontrat Bilgileri:`);
  console.log(`🎯 Oyun Hesabı: ${gameAccount}`);
  console.log(`💵 Min Bahis: ${ethers.formatEther(minBet)} ETH`);
  console.log(`📈 Platform Fee: ${Number(platformFee) / 100}%`);
  console.log(`📝 Toplam Anket: ${totalPolls}`);

  console.log(`\n🔗 Base Explorer: https://basescan.org/address/${address}`);
  console.log(`🎉 Deployment tamamlandı!`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment hatası:", error);
    process.exit(1);
  }); 