import CredentialsProvider from "next-auth/providers/credentials"
import prisma from "./db"
import bcrypt from "bcryptjs"


export const authOptions = {
    providers: [
        CredentialsProvider({
            name: "credentials",
            credentials: {
                phone: { label: "Phone" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials) {
                if (!credentials) {
                    return null
                }

                try {
                    console.log("hello2");
                    console.log("Credentials received:", credentials);

                    const existingUser = await prisma.user.findFirst({ where: { phone: credentials?.phone } })
                    console.log("Existing user found:", existingUser ? "Yes" : "No");

                    if (!existingUser) {
                        console.log("User not found for phone:", credentials?.phone);
                        throw new Error("User does not exist")
                    }

                    console.log("Comparing passwords...");
                    const res = await bcrypt.compare(credentials.password, existingUser.password)
                    console.log("Password match result:", res);


                    if (!res) {
                        console.log("hello5");
                        throw new Error("Invalid Password")
                    }


                    return {
                        id: existingUser.id,
                        image: existingUser.image,
                        name: existingUser.name,
                    }
                } catch (err: any) {
                    console.error("Auth error:", err);
                    throw new Error(err.message)
                }
            },
        })
    ],
    session: {
        strategy: "jwt" as const
    },
    secret: process.env.NEXTAUTH_SECRET,
    debug: true,
    callbacks: {
        jwt: async ({ token, user }: any) => {
            if (user) {
                token.uid = user.id;
            }
            return token;
        },
        session: ({ session, token, user }: any) => {
            if (session.user) {
                session.user.id = token.sub
            }
            return session
        }
    },
    pages: {
        signIn: "/login"
    }
}