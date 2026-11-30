import { AppDataSource } from '../data-source';
import { ProductEntity } from '../../../domain/entities/product.entity';
import { PRODUCT_SEEDS } from './products.seed-data';

async function runSeed() {
  await AppDataSource.initialize();

  const repository = AppDataSource.getRepository(ProductEntity);

  for (const seed of PRODUCT_SEEDS) {
    const existing = await repository.findOne({ where: { name: seed.name } });
    if (existing) {
      continue;
    }
    await repository.save(repository.create(seed));
  }

  console.log(`Seed completed: ${PRODUCT_SEEDS.length} products ensured.`);

  await AppDataSource.destroy();
}

runSeed().catch(async (error) => {
  console.error('Seed failed:', error);
  await AppDataSource.destroy();
  process.exit(1);
});
