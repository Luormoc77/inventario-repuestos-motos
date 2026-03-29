/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_882525820")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.id != \"\"",
    "deleteRule": "@request.auth.id != \"\"",
    "updateRule": "@request.auth.id != \"\""
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_882525820")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.rol = \"\"",
    "deleteRule": "@request.auth.rol = \"\"",
    "updateRule": "@request.auth.rol = \"\""
  }, collection)

  return app.save(collection)
})
