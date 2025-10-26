import type { CollectionConfig } from "payload"

import { isAdmin } from "../access"

type AccessUser = {
    id?: string
    role?: "admin" | "editor"
}

export const Users: CollectionConfig = {
    slug: "users",
    admin: {
        defaultColumns: ["email", "role", "createdAt"],
        useAsTitle: "email",
    },
	auth: true,
    access: {
        read: ({ req }) => {
      // admin vidí vše
      if (req.user?.role === "admin") return true;
      // ostatní vidí jen sami sebe
      if (req.user) {
        return { id: { equals: req.user.id } };
      }
      return false;
    },
  
        update: ({ req, id }) => {
            const user = req.user

            if (!user) {
                return false
            }

            if (user.role === "admin") {
                return true
            }

            return user.id === id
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
            ],
        },
    ],
}
