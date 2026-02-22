/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_308246142")

  // update collection data
  unmarshal({
    "indexes": [
      "CREATE INDEX `idx_XJI9CxW4KS` ON `productos` (\n  `nombre`,\n  `marca`,\n  `modelo_moto`\n)"
    ]
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_308246142")

  // update collection data
  unmarshal({
    "indexes": []
  }, collection)

  return app.save(collection)
})
