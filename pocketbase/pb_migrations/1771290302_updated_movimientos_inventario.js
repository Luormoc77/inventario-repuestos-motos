/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_1550850849")

  // update collection data
  unmarshal({
    "indexes": [
      "CREATE INDEX `idx_UGFKGFyoKj` ON `movimientos_inventario` (\n  `producto`,\n  `fecha`\n)",
      "CREATE INDEX `idx_j8vdhGdmxu` ON `movimientos_inventario` (`fecha`)",
      "CREATE INDEX `idx_F3OSqrLCJm` ON `movimientos_inventario` (\n  `tipo`,\n  `fecha`\n)"
    ]
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_1550850849")

  // update collection data
  unmarshal({
    "indexes": [
      "CREATE INDEX `idx_UGFKGFyoKj` ON `movimientos_inventario` (\n  `producto`,\n  `fecha`\n)",
      "CREATE INDEX `idx_j8vdhGdmxu` ON `movimientos_inventario` (`fecha`)"
    ]
  }, collection)

  return app.save(collection)
})
