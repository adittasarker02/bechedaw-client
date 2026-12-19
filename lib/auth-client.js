"use client";

import { createAuthClient } from "better-auth/react";
import { jwtClient, inferAdditionalFields } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [jwtClient(), inferAdditionalFields({
    user: {
      role: { type: "string" },
      sellerStatus: { type: "string" },
      phone: { type: "string" },
      address: { type: "string" },
      businessName: { type: "string" },
      wantsToSell: { type: "boolean" },
    },
  })],
});
