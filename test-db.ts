import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

// Load .env file
dotenv.config();

async function testDatabaseConnection() {
  console.log('🔍 Testing database connection...\n');

  const config = {
    type: 'postgres' as const,
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASS || 'postgres',
    database: process.env.DB_NAME || 'tourism_management',
  };

  const dataSource = new DataSource(config);

  try {
    await dataSource.initialize();
    console.log('✅ Database connection successful!');
    console.log('📊 Connection details:');
    console.log(`   Host: ${config.host}`);
    console.log(`   Port: ${config.port}`);
    console.log(`   Database: ${config.database}`);
    console.log(`   Username: ${config.username}`);

    // Test query
    const result = await dataSource.query('SELECT NOW()');
    console.log(`\n⏰ Server time: ${result[0].now}`);

    await dataSource.destroy();
    console.log('\n✅ Test completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database connection failed!');
    console.error('Error details:', error.message);
    console.error('\n💡 Please check:');
    console.error('   1. PostgreSQL is running');
    console.error('   2. Database credentials in .env file');
    console.error('   3. Database "tourism_management" exists');
    process.exit(1);
  }
}

testDatabaseConnection();
