import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'item'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.text('id').primary()
      table.string('title', 255).notNullable()
      table.string('description', 255)
      table.text('created_at')
      table.text('owner_id').notNullable().references('id').inTable('user').onDelete('CASCADE')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
