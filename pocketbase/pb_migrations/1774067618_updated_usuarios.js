/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_882525820")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.rol = \"\"",
    "deleteRule": "@request.auth.rol = \"\"",
    "listRule": "@request.auth.id != \"\"",
    "updateRule": "@request.auth.rol = \"\""
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_882525820")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.rol = \"Admin\"",
    "deleteRule": "@request.auth.rol = \"Admin\"",
    "listRule": "@request.auth.id != \"Admin\"",
    "updateRule": "@request.auth.rol = \"Admin\""
  }, collection)

  return app.save(collection)
})
