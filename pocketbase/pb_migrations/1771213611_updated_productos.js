/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_308246142")

  // update collection data
  unmarshal({
    "indexes": [
      "CREATE INDEX `idx_XJI9CxW4KS` ON `productos` (\n  `nombre`,\n  `marca`,\n  `modelo_moto`\n)",
      "CREATE INDEX `idx_T1JY3f7ADu` ON `productos` (`precio_unitario`)",
      "CREATE INDEX `idx_OEBJMfgRFF` ON `productos` (`activo`)",
      "CREATE INDEX `idx_kuy21q6XO2` ON `productos` (\n  `categoria`,\n  `marca`\n)"
    ]
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_308246142")

  // update collection data
  unmarshal({
    "indexes": [
      "CREATE INDEX `idx_XJI9CxW4KS` ON `productos` (\n  `nombre`,\n  `marca`,\n  `modelo_moto`\n)",
      "CREATE INDEX `idx_T1JY3f7ADu` ON `productos` (`precio_unitario`)",
      "CREATE INDEX `idx_OEBJMfgRFF` ON `productos` (`activo`)"
    ]
  }, collection)

  return app.save(collection)
})
