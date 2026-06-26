# Progetto in Numeri

Un piccolo budget planner per progetti sociali, bandi, iniziative associative e riunioni in cui qualcuno dice: “facciamo due conti al volo”.

L’obiettivo non è sostituire il commercialista, il consulente o il bando letto bene. L’obiettivo è arrivare a quelle persone con una bozza più ordinata di un foglio Excel chiamato `budget_definitivo_v8_finale_vero.xlsx`.

## Cosa fa

- Inserisce dati essenziali del progetto
- Gestisce voci di costo per categoria
- Calcola budget complessivo, contributo richiesto e cofinanziamento
- Stima il costo per beneficiario
- Mostra una ripartizione visuale delle categorie di spesa
- Salva automaticamente nel browser
- Esporta CSV e backup JSON
- Stampa o salva una bozza PDF dal browser

## Cosa non fa

- Non verifica se una spesa è ammissibile in un bando
- Non sostituisce le regole dell’avviso o del disciplinare
- Non compila automaticamente la parte economica di una domanda
- Non sostituisce la verifica contabile, fiscale o legale

Insomma: è una bussola, non un lasciapassare universale.

## Avvio

```bash
git clone https://github.com/TUO-USERNAME/progetto-in-numeri.git
cd progetto-in-numeri
```

Apri `index.html` nel browser oppure usa Live Server in VS Code.

## Tecnologie

- HTML
- CSS
- JavaScript
- LocalStorage

Nessun framework e nessuna dipendenza. Il progetto resta intenzionalmente semplice da pubblicare su GitHub Pages.

## Privacy

I dati restano nel browser in cui usi il sito. Se cancelli i dati del browser o cambi dispositivo, la bozza non si trasferisce da sola.

Usa il backup JSON quando il budget inizia a diventare serio. Il browser è affidabile, ma non è un archivio storico nazionale.

## Idee future

- Importazione del backup JSON
- Duplicazione di un budget
- Voci con quantità e costo unitario
- Confronto tra budget previsto e consuntivo
- Export Excel
- Grafici per mese e linea di attività
- Template per bandi ricorrenti
