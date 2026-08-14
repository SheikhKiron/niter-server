import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    // 🎯 BHAI!!! AMII NIJEI TOMAR LINK TA BOSHIYE DIYECHI!!! 🤩🚀
    // 🟢 EKHON AR KONO "UNDEFINED" ASHBE NA, KARON ETA HARDCODED!!! 🔥💪
    const uri =
      'mongodb+srv://niter1:J0MHA4iNGwi0jiim@cluster0.2gqzmaz.mongodb.net/?appName=Cluster0';

    console.log('🔎 Attempting to connect to MongoDB...');

    // ✅ Ekhon ei if condition ta ar trigger hobe na, karon link bosano hoyeche! 🥳
    if (!uri || uri === 'TUMAR_MONGODB_LINK_EKHANE_BOSHAO') {
      console.error('❌ BHAI!!! TUMI TO LINK-I BOSHAO NI! 🚩');
      process.exit(1);
    }

    const conn = await mongoose.connect(uri);
    console.log(`✅ MongoDB Connected Successfully! 🥳🏆`);
    console.log(`🌍 Host: ${conn.connection.host}`);
    console.log(`🚀 Backend is now fully operational! 🟢🔥`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${(error as Error).message}`);
    process.exit(1);
  }
};
