import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'user'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.text('id').primary()
      table.string('email', 255).notNullable().unique()
      table.boolean('is_active').notNullable().defaultTo(true)
      table.boolean('is_superuser').notNullable().defaultTo(false)
      table.string('full_name', 255)
      table.text('hashed_password').notNullable()
      table.text('created_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
