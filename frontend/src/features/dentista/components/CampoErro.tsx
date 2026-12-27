export function CampoErro({ mensagem }: { mensagem?: string }) {
  if (!mensagem) return null;
  return (
    <p className="mt-1 text-xs font-medium text-[#B45309]" role="alert">
      {mensagem}
    </p>
  );
}
