export const openapi = {
  openapi: "3.0.3",
  info: { title: "QuickBite Demo API", version: "1.0.0", description: "Public, temporary demonstration data. Do not enter personal information." },
  paths: {
    "/api/v1/restaurants": { get: { summary: "List kitchens and menus", responses: { "200": { description: "Catalog" } } } },
    "/api/v1/restaurants/{id}/menu/{itemId}": { post: { summary: "Update a demo menu item",
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }, { name: "itemId", in: "path", required: true, schema: { type: "string" } }],
      requestBody: { content: { "application/json": { schema: { type: "object", properties: { price: { type: "integer" }, available: { type: "boolean" } } } } } },
      responses: { "200": { description: "Updated item" }, "400": { description: "Invalid item" } } } },
    "/api/v1/orders": {
      get: { summary: "List demo orders", responses: { "200": { description: "Orders" } } },
      post: { summary: "Place a sample order", requestBody: { required: true, content: { "application/json": { schema: { type: "object", properties: {
        restaurantId: { type: "string", example: "vehari-grill" },
        lines: { type: "array", items: { type: "object", properties: { itemId: { type: "string", example: "tikka" }, quantity: { type: "integer", example: 1 } } } },
        destination: { type: "object", properties: { lat: { type: "number", example: 30.05 }, lng: { type: "number", example: 72.355 } } }
      } } } } }, responses: { "201": { description: "Order created" }, "400": { description: "Invalid order" } } }
    },
    "/api/v1/orders/{id}": { get: { summary: "Read an order", parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], responses: { "200": { description: "Order" }, "404": { description: "Not found" } } } },
    "/api/v1/orders/{id}/advance": { post: { summary: "Advance a demo order", parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], responses: { "200": { description: "Updated order" } } } },
    "/api/v1/orders/{id}/simulate": { post: { summary: "Start simulated delivery", parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], responses: { "200": { description: "Simulation started" } } } }
  }
};
