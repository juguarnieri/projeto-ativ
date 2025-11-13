require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
console.log('');
console.log('');
  console.log('🌱 Iniciando seed...');

  await prisma.movimentacao.deleteMany();
  await prisma.usuario.deleteMany();
  await prisma.lanche.deleteMany();

  console.log('🧹 Dados antigos removidos.');
  // Criar usuários com senhas já em hash (conforme especificado)
  const usuarioAdmin = await prisma.usuario.create({
    data: {
      nome: 'admin',
      senha: '$2a$12$EUfURynm7OdATX1oROY98u6GthSyV/BAxfNVcyjilFgdWu/R8pS3W',
    },
  });

  const usuarioGerente = await prisma.usuario.create({
    data: {
      nome: 'gerente',
      senha: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5NU7UOuN6qZ/.',
    },
  });

  const usuarioAtendente = await prisma.usuario.create({
    data: {
      nome: 'atendente',
      senha: '$2a$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    },
  });

  console.log('👤 Usuários criados.');

  // Criar lanches (observação: o modelo atual não possui campo de preço)
  const lanche1 = await prisma.lanche.create({ data: { nome: 'X-Burger', estoque_minimo: 10 } });
  const lanche2 = await prisma.lanche.create({ data: { nome: 'X-Salada', estoque_minimo: 8 } });
  const lanche3 = await prisma.lanche.create({ data: { nome: 'X-Bacon', estoque_minimo: 5 } });

  console.log('🍔 Lanches criados.');


  await prisma.movimentacao.create({
    data: {
      tipo: 'entrada',
      quantidade: 50,
      usuarioId: usuarioAdmin.id,
      lancheId: lanche1.id,
    },
  });

  await prisma.movimentacao.create({
    data: {
      tipo: 'entrada',
      quantidade: 30,
      usuarioId: usuarioAdmin.id,
      lancheId: lanche2.id,
    },
  });

  await prisma.movimentacao.create({
    data: {
      tipo: 'saida',
      quantidade: 5,
      usuarioId: usuarioGerente.id,
      lancheId: lanche1.id,
    },
  });

  console.log('📦 Movimentações criadas.');

}

main()
  .then(() => console.log('✅ Seed concluído com sucesso!'))
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });