# Procesos masivos rules
- Bulk payments (carga_tdv) validate against the bank payroll PDF by default (pdfjs in browser, RUT + exact amount, each record used once); only REFERENCIA «Pagado» is payable and skipping the payroll needs explicit confirmation, because a rejected transfer must never be marked Pagada. Client-side safeguard only.
- Bank-rejected rows count as «Con problema»; the card presets them in the bank-data email wizard (re-checked before each send), and the Pagos tab stays mounted so its review survives the switch.
