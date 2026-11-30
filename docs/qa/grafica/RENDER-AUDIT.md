# Render audit — 2026-11-30T14:43:47.855Z

Viewport: 411x923 (portrait) e 923x411 (landscape), tema scuro, data finta 2026-11-19, dataset stress-100.

| Screenshot | Stato | View | Font | a) testo spezzato | b) testo tagliato | c) ellissi/overflow | Warning |
|---|---|---|---|---|---|---|---|
| oggi-portrait.jpg | oggi | portrait | 1.0 | 0 | 0 | 0 | 0 |
| squadra-portrait.jpg | squadra | portrait | 1.0 | 0 | 0 | 0 | 0 |
| piano-portrait.jpg | piano | portrait | 1.0 | 0 | 1 | 0 | 33 |
| regia-portrait.jpg | regia | portrait | 1.0 | 0 | 10 | 0 | 0 |
| cronometro-pronta-portrait.jpg | cronometro-pronta | portrait | 1.0 | 0 | 48 | 0 | 47 |
| cronometro-live1-portrait.jpg | cronometro-live1 | portrait | 1.0 | 0 | 0 | 0 | 26 |
| cronometro-live4-portrait.jpg | cronometro-live4 | portrait | 1.0 | 0 | 0 | 0 | 26 |
| risultati-10-portrait.jpg | risultati-10 | portrait | 1.0 | 0 | 1 | 0 | 0 |
| risultati-3-portrait.jpg | risultati-3 | portrait | 1.0 | 0 | 1 | 0 | 0 |
| risultati-10-portrait.jpg | risultati-10 | portrait | 1.0 | 0 | 1 | 0 | 0 |
| storico-portrait.jpg | storico | portrait | 1.0 | 0 | 0 | 0 | 0 |
| oggi-portrait-font13.jpg | oggi | portrait | 1.3 | 0 | 0 | 0 | 1 |
| squadra-portrait-font13.jpg | squadra | portrait | 1.3 | 0 | 0 | 0 | 0 |
| regia-portrait-font13.jpg | regia | portrait | 1.3 | 1 | 47 | 2 | 0 |
| cronometro-live1-portrait-font13.jpg | cronometro-live1 | portrait | 1.3 | 0 | 0 | 0 | 1 |
| risultati-10-portrait-font13.jpg | risultati-10 | portrait | 1.3 | 0 | 1 | 0 | 0 |
| risultati-10-portrait-font13.jpg | risultati-10 | portrait | 1.3 | 0 | 1 | 0 | 0 |
| oggi-landscape.jpg | oggi | landscape | 1.0 | 0 | 0 | 0 | 0 |
| squadra-landscape.jpg | squadra | landscape | 1.0 | 0 | 0 | 0 | 0 |
| piano-landscape.jpg | piano | landscape | 1.0 | 0 | 0 | 0 | 30 |
| regia-landscape.jpg | regia | landscape | 1.0 | 0 | 0 | 0 | 0 |
| cronometro-pronta-landscape.jpg | cronometro-pronta | landscape | 1.0 | 0 | 1 | 0 | 0 |
| cronometro-live1-landscape.jpg | cronometro-live1 | landscape | 1.0 | 0 | 0 | 0 | 2 |
| cronometro-live4-landscape.jpg | cronometro-live4 | landscape | 1.0 | 0 | 0 | 0 | 2 |
| risultati-10-landscape.jpg | risultati-10 | landscape | 1.0 | 0 | 1 | 0 | 0 |
| risultati-3-landscape.jpg | risultati-3 | landscape | 1.0 | 0 | 1 | 0 | 2 |
| risultati-10-landscape.jpg | risultati-10 | landscape | 1.0 | 0 | 0 | 0 | 0 |
| storico-landscape.jpg | storico | landscape | 1.0 | 0 | 1 | 0 | 0 |

## Dettagli violazioni (prime 5 per categoria)

### piano-portrait.jpg

```json
{
 "a": [],
 "b": [
  {
   "tag": "SECTION",
   "cls": "overflow-hidden rounded-xl border border-border-hairline bg-",
   "testo": "Periodizzazione",
   "offender": "S40 @SPAN.flex-1 text-center font-label-caps text-"
  }
 ],
 "c": []
}
```

### regia-portrait.jpg

```json
{
 "a": [],
 "b": [
  {
   "tag": "SPAN",
   "cls": "font-body-bold text-[11px] text-on-surface line-clamp-3 lead",
   "testo": "Di Bartolomeo",
   "offender": "Di Bartolomeo @SPAN.font-body-bold text-[11px] text-on-surfa"
  },
  {
   "tag": "SPAN",
   "cls": "font-body-bold text-[11px] text-on-surface line-clamp-3 lead",
   "testo": "Di Castelnuovo",
   "offender": "Di Castelnuovo @SPAN.font-body-bold text-[11px] text-on-surfa"
  },
  {
   "tag": "SPAN",
   "cls": "font-body-bold text-[11px] text-on-surface line-clamp-3 lead",
   "testo": "Quattrociocchi",
   "offender": "Quattrociocchi @SPAN.font-body-bold text-[11px] text-on-surfa"
  },
  {
   "tag": "SPAN",
   "cls": "font-body-bold text-[11px] text-on-surface line-clamp-3 lead",
   "testo": "Di Cristofaro",
   "offender": "Di Cristofaro @SPAN.font-body-bold text-[11px] text-on-surfa"
  },
  {
   "tag": "SPAN",
   "cls": "font-body-bold text-[11px] text-on-surface line-clamp-3 lead",
   "testo": "Della Ventura",
   "offender": "Della Ventura @SPAN.font-body-bold text-[11px] text-on-surfa"
  }
 ],
 "c": []
}
```

### cronometro-pronta-portrait.jpg

```json
{
 "a": [],
 "b": [
  {
   "tag": "DIV",
   "cls": "relative flex-1 min-h-0 rounded-lg border-l-4 bg-surface-con",
   "testo": "○",
   "offender": "○ @SPAN.text-[12px] leading-none shrink-0 text-o"
  },
  {
   "tag": "DIV",
   "cls": "relative flex-1 min-h-0 rounded-lg border-l-4 bg-surface-con",
   "testo": "○",
   "offender": "○ @SPAN.text-[12px] leading-none shrink-0 text-o"
  },
  {
   "tag": "DIV",
   "cls": "relative flex-1 min-h-0 rounded-lg border-l-4 bg-surface-con",
   "testo": "○",
   "offender": "○ @SPAN.text-[12px] leading-none shrink-0 text-o"
  },
  {
   "tag": "DIV",
   "cls": "relative flex-1 min-h-0 rounded-lg border-l-4 bg-surface-con",
   "testo": "○",
   "offender": "○ @SPAN.text-[12px] leading-none shrink-0 text-o"
  },
  {
   "tag": "DIV",
   "cls": "relative flex-1 min-h-0 rounded-lg border-l-4 bg-surface-con",
   "testo": "○",
   "offender": "○ @SPAN.text-[12px] leading-none shrink-0 text-o"
  }
 ],
 "c": []
}
```

### risultati-10-portrait.jpg

```json
{
 "a": [],
 "b": [
  {
   "tag": "DIV",
   "cls": "flex flex-col h-full min-h-0 w-full select-none bg-surface t",
   "testo": "05:00.00",
   "offender": "2026-11-19 @P.font-label-caps text-label-caps text-on-"
  }
 ],
 "c": []
}
```

### risultati-3-portrait.jpg

```json
{
 "a": [],
 "b": [
  {
   "tag": "DIV",
   "cls": "flex flex-col h-full min-h-0 w-full select-none bg-surface t",
   "testo": "05:00.00",
   "offender": "2026-11-19 @P.font-label-caps text-label-caps text-on-"
  }
 ],
 "c": []
}
```

### risultati-10-portrait.jpg

```json
{
 "a": [],
 "b": [
  {
   "tag": "DIV",
   "cls": "flex flex-col h-full min-h-0 w-full select-none bg-surface t",
   "testo": "05:00.00",
   "offender": "2026-11-19 @P.font-label-caps text-label-caps text-on-"
  }
 ],
 "c": []
}
```

### regia-portrait-font13.jpg

```json
{
 "a": [
  {
   "tag": "SPAN",
   "cls": "font-headline-sm text-headline-sm font-bold text-on-surface ",
   "testo": "Regia · Vasca 25 m",
   "spezzate": 2
  }
 ],
 "b": [
  {
   "tag": "SPAN",
   "cls": "font-body-bold text-[11px] text-on-surface line-clamp-3 lead",
   "testo": "Noce",
   "offender": "Noce @SPAN.font-body-bold text-[11px] text-on-surfa"
  },
  {
   "tag": "SPAN",
   "cls": "font-body-bold text-[11px] text-on-surface line-clamp-3 lead",
   "testo": "Di Bartolomeo",
   "offender": "Di Bartolomeo @SPAN.font-body-bold text-[11px] text-on-surfa"
  },
  {
   "tag": "SPAN",
   "cls": "font-body-bold text-[11px] text-on-surface line-clamp-3 lead",
   "testo": "Di Castelnuovo",
   "offender": "Di Castelnuovo @SPAN.font-body-bold text-[11px] text-on-surfa"
  },
  {
   "tag": "SPAN",
   "cls": "font-body-bold text-[11px] text-on-surface line-clamp-3 lead",
   "testo": "Tuntuni",
   "offender": "Tuntuni @SPAN.font-body-bold text-[11px] text-on-surfa"
  },
  {
   "tag": "SPAN",
   "cls": "font-body-bold text-[11px] text-on-surface line-clamp-3 lead",
   "testo": "D'Esposito",
   "offender": "D'Esposito @SPAN.font-body-bold text-[11px] text-on-surfa"
  }
 ],
 "c": [
  {
   "tipo": "interattivo-fuori",
   "tag": "BUTTON",
   "testo": "Opzioni corsia 3",
   "right": 422
  },
  {
   "tipo": "interattivo-fuori",
   "tag": "BUTTON",
   "testo": "Opzioni corsia 6",
   "right": 422
  }
 ]
}
```

### risultati-10-portrait-font13.jpg

```json
{
 "a": [],
 "b": [
  {
   "tag": "DIV",
   "cls": "flex flex-col h-full min-h-0 w-full select-none bg-surface t",
   "testo": "05:00.00",
   "offender": "2026-11-19 @P.font-label-caps text-label-caps text-on-"
  }
 ],
 "c": []
}
```

### risultati-10-portrait-font13.jpg

```json
{
 "a": [],
 "b": [
  {
   "tag": "DIV",
   "cls": "flex flex-col h-full min-h-0 w-full select-none bg-surface t",
   "testo": "05:00.00",
   "offender": "2026-11-19 @P.font-label-caps text-label-caps text-on-"
  }
 ],
 "c": []
}
```

### cronometro-pronta-landscape.jpg

```json
{
 "a": [],
 "b": [
  {
   "tag": "DIV",
   "cls": "flex flex-col h-full min-h-0 w-full select-none bg-surface t",
   "testo": "05:00.00",
   "offender": "Sessione interrotta @H3.font-headline-sm text-base font-bold mb-"
  }
 ],
 "c": []
}
```

### risultati-10-landscape.jpg

```json
{
 "a": [],
 "b": [
  {
   "tag": "DIV",
   "cls": "flex flex-col h-full min-h-0 w-full select-none bg-surface t",
   "testo": "05:00.00",
   "offender": "Sessione interrotta @H3.font-headline-sm text-base font-bold mb-"
  }
 ],
 "c": []
}
```

### risultati-3-landscape.jpg

```json
{
 "a": [],
 "b": [
  {
   "tag": "DIV",
   "cls": "flex flex-col h-full min-h-0 w-full select-none bg-surface t",
   "testo": "05:00.00",
   "offender": "Sessione interrotta @H3.font-headline-sm text-base font-bold mb-"
  }
 ],
 "c": []
}
```

### storico-landscape.jpg

```json
{
 "a": [],
 "b": [
  {
   "tag": "DIV",
   "cls": "flex flex-col h-full min-h-0 w-full select-none bg-surface t",
   "testo": "05:00.00",
   "offender": "Sessione interrotta @H3.font-headline-sm text-base font-bold mb-"
  }
 ],
 "c": []
}
```


**Totale violazioni: 118**
