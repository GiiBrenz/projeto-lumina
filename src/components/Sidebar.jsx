import React from 'react';
import { NavLink } from 'react-router-dom';

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <h2 className="sidebar-logo">Lumina</h2>
      <nav className="sidebar-nav">
        <NavLink to="/residentes" className={({isActive}) => isActive ? "sidebar-link active" : "sidebar-link"}>Idosos</NavLink>
        <NavLink to="/medicacoes" className={({isActive}) => isActive ? "sidebar-link active" : "sidebar-link"}>Medicação</NavLink>
        <NavLink to="/plantao" className={({isActive}) => isActive ? "sidebar-link active" : "sidebar-link"}>Plantão</NavLink>
        <NavLink to="/agenda" className={({isActive}) => isActive ? "sidebar-link active" : "sidebar-link"}>Agenda</NavLink>
      </nav>
    </aside>
  );
};
export default Sidebar;