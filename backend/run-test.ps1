$scriptPath = "c:\Users\diego\Downloads\Technova_Tienda_Electronica_FullStack\backend"

# Iniciar servidor en nueva ventana
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$scriptPath'; npm start"

# Esperar a que el servidor esté listo
Start-Sleep -Seconds 4

# Ejecutar el test
cd $scriptPath
node test-transbank-simple.js

# Esperar antes de cerrar
Read-Host "Presiona Enter para terminar"
