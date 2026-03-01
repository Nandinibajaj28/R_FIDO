import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    try {
        await prisma.$connect()
        console.log('Database connection successful')
        const users = await prisma.user.findMany({ take: 1 })
        console.log('Query successful, found users:', users.length)
    } catch (error) {
        console.error('Database connection failed:', error)
    } finally {
        await prisma.$disconnect()
    }
}

main()
