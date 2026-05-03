package com.victor.tareas.service;

import com.victor.tareas.model.Tarea;
import com.victor.tareas.repository.TareaRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TareaService {

    private final TareaRepository repository;

    public TareaService(TareaRepository repository) {
        this.repository = repository;
    }

    public List<Tarea> listarTodas() {
        return repository.findAll();
    }

    public Optional<Tarea> buscarPorId(Long id) {
        return repository.findById(id);
    }

    public Tarea crear(Tarea tarea) {
        return repository.save(tarea);
    }

    public Optional<Tarea> actualizar(Long id, Tarea datos) {
        return repository.findById(id).map(tarea -> {
            tarea.setTitulo(datos.getTitulo());
            tarea.setDescripcion(datos.getDescripcion());
            tarea.setCompletada(datos.getCompletada());
            return repository.save(tarea);
        });
    }

    public boolean eliminar(Long id) {
        if (repository.existsById(id)) {
            repository.deleteById(id);
            return true;
        }
        return false;
    }
}
