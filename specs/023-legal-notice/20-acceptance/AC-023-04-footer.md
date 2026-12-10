# AC-023-04: Footer legal line

## AC-023-04-01 — Landing footer
Given path / and locale es
When App renders
Then the footer contains "«NOMBRE Y APELLIDOS»" and a link "Aviso legal" with href /legal

## AC-023-04-02 — Footer on privacy and legal pages
Given path /privacy, then /legal
When App renders
Then each footer contains "«NOMBRE Y APELLIDOS»" and the /legal link

## AC-023-04-03 — English label
Given locale en
When the footer renders
Then the link reads "Legal notice" and the privacy link remains
