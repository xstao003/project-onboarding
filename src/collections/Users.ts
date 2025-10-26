import type { CollectionConfig } from "payload"

import { isAdmin } from "../access"

type AccessUser = {
    id?: string
    role?: "admin" | "editor" | "viewer" // přidání role
}

export const Users: CollectionConfig = {
    slug: "users",
    admin: {
        defaultColumns: ["email", "role", "createdAt"],
        useAsTitle: "email",
    },
	auth: true,
    access: {
        read: ({ req }) => !!req.user, // číst může každý přihlášený (admin/editor/viewer)
        update: ({ req, id }) => {
            const user = req.user as AccessUser | undefined

            if (!user) {
                return false
            }

            if (user.role === "admin") {
                return true
            }

            if(user.role === "editor"){
            return user.id === id
            }
            return false // pro viewera
        },
        delete: isAdmin,
    },
    fields: [
        {
            name: "role",
            type: "select",
            defaultValue: "editor",
            required: true,
            options: [
                {
                    label: "Admin",
                    value: "admin",
                },
                {
                    label: "Editor",
                    value: "editor",
                },
                {
                    label: "Viewer",
                    value: "viewer",
                },
            ],
                    // viewer svou/ničí roli neuvidí v API; měnit role smí jen admin
            access: {
                read: ({ req }) => req.user?.role !== "viewer",
                update: ({ req }) => req.user?.role === "admin",
            },
            admin: {
                // v Admin UI roli neukazuj viewerovi
                condition: ({ user }) => user?.role !== "viewer",
            },

        },
    ],
}
