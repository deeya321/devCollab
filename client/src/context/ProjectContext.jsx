import { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

const ProjectContext = createContext();

export const ProjectProvider = ({ children }) => {

    const [projects, setProjects] = useState([]);

    const fetchProjects = async () => {

        try {

            const res = await api.get("/projects");

            setProjects(res.data.projects);

        } catch (error) {

            console.log(error);

        }

    };

    useEffect(() => {

        fetchProjects();

    }, []);

    return (
        <ProjectContext.Provider
            value={{
                projects,
                fetchProjects,
            }}
        >
            {children}
        </ProjectContext.Provider>
    );
};

export const useProjects = () => useContext(ProjectContext);