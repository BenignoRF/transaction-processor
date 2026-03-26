import 'reflect-metadata';
import 'dotenv/config';
import { DataSource } from 'typeorm';
import { dataSourceOptions } from '../../config/typeorm.config';
import { typeOrmConfig } from '../../config/typeorm.config';
import { AccountEntity } from '../infrastructure/entities/account.entity';
import { MerchantEntity } from '../infrastructure/entities/merchant.entity';

const dataSource = new DataSource(dataSourceOptions);

async function seed() {
  await dataSource.initialize();

  const accountRepository = dataSource.getRepository(AccountEntity);
  const merchantRepository = dataSource.getRepository(MerchantEntity);

  const existingUser = await accountRepository.findOne({
    where: { userId: 'user-001' },
  });

  if (!existingUser) {
    const account = accountRepository.create({
      userId: 'user-001',
      balance: 500.0,
      currency: 'PEN',
    });
    await accountRepository.save(account);
  }

  const existingMerchant = await merchantRepository.findOne({
    where: { merchantId: 'merchant-001' },
  });

  if (!existingMerchant) {
    const merchant = merchantRepository.create({
      merchantId: 'merchant-001',
      balance: 0,
      currency: 'PEN',
    });
    await merchantRepository.save(merchant);
  }

  console.log('Seed executed successfully');
  await dataSource.destroy();
}

seed().catch(async (error) => {
  console.error(error);
  if (dataSource.isInitialized) {
    await dataSource.destroy();
  }
});