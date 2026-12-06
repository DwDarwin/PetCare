export default function Valoracion({ valor, opiniones = null }) {
  const numero = Number(valor) || 0;
  const texto = opiniones === null
    ? numero.toFixed(1).replace('.', ',')
    : `${numero.toFixed(1).replace('.', ',')} · ${opiniones} opiniones`;

  return (
    <span className="valoracion" aria-label={`Valoración ${texto} de 5`}>
      <span aria-hidden="true">
        {Array.from({ length: 5 }, (_, indice) => (
          <i
            key={indice}
            className={`bi ${indice < Math.round(numero) ? 'bi-star-fill' : 'bi-star'}`}
          />
        ))}
      </span>
      <span className="valoracion__texto">{texto}</span>
    </span>
  );
}
