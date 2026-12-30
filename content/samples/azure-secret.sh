# The service may read these secrets, and change none
az role assignment create \
  --assignee-object-id "$SERVICE_ID" \
  --assignee-principal-type ServicePrincipal \
  --role "Key Vault Secrets User" \
  --scope "$VAULT_ID"

# The setting says where the password is, not what it is
az functionapp config appsettings set \
  --name books-api --resource-group books --settings \
  "DB=@Microsoft.KeyVault(VaultName=books-kv;SecretName=db)"
