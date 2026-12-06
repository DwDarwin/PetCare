export default function Testimonio({ resena }) {
  return (
    <article className="tarjeta testimonio">
      <div className="testimonio__estrellas" aria-label={`${resena.valoracion} de 5 estrellas`}>
        {Array.from({ length: resena.valoracion }, (_, indice) => (
          <i key={indice} className="bi bi-star-fill" aria-hidden="true" />
        ))}
      </div>
      <p className="testimonio__texto">{resena.texto}</p>
      <p className="testimonio__autor">{resena.autor}</p>
      <p className="testimonio__detalle">{resena.detalle}</p>
    </article>
  );
}
