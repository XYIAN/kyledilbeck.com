az group create --name books --location westus2
# The storage account "booksfiles" is already there
az functionapp create --name books-api \
  --resource-group books --storage-account booksfiles \
  --flexconsumption-location westus2 \
  --runtime dotnet-isolated --runtime-version 10.0
az functionapp identity assign \
  --name books-api --resource-group books
