resource "azurerm_resource_group" "books" {
  name     = "books-${var.environment}"
  location = "westus2"

  lifecycle {
    prevent_destroy = true
  }
}
